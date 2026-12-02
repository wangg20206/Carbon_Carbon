import net from 'node:net';
import tls from 'node:tls';

function readSmtpLine(socket) {
  return new Promise((resolve, reject) => {
    let buffer = '';
    const onData = (chunk) => {
      buffer += chunk.toString('utf8');
      const lines = buffer.split(/\r?\n/);
      for (let i = 0; i < lines.length - 1; i++) {
        const line = lines[i];
        if (/^\d{3} /.test(line)) {
          cleanup();
          resolve({ code: Number(line.slice(0, 3)), text: buffer });
          return;
        }
      }
    };
    const onErr = (err) => { cleanup(); reject(err); };
    const cleanup = () => {
      socket.off('data', onData);
      socket.off('error', onErr);
    };
    socket.on('data', onData);
    socket.on('error', onErr);
  });
}

async function sendSmtpCmd(socket, cmd, expectCodes) {
  if (cmd !== null) socket.write(`${cmd}\r\n`);
  const res = await readSmtpLine(socket);
  if (!expectCodes.includes(res.code)) {
    throw new Error(`SMTP error ${res.code}: ${res.text.trim()}`);
  }
  return res;
}

export async function sendVerificationEmail({ to, studentId, code }) {
  const resendKey = process.env.RESEND_API_KEY || '';
  const fromEmail = process.env.MAIL_FROM || process.env.SMTP_USER || 'noreply@nkust-carbon.local';
  const subject = '【AI 校園個人碳排放】重設密碼驗證碼';
  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:auto;padding:24px;border:1px solid #e1e8e2;border-radius:12px;">
      <h2 style="color:#256343;margin-top:0;">AI 校園個人碳排放</h2>
      <p>學號 <strong>${studentId}</strong> 您好：</p>
      <p>您正在申請重設登入密碼，請於 10 分鐘內輸入以下 6 位數驗證碼：</p>
      <div style="font-size:28px;font-weight:700;letter-spacing:6px;background:#eef6f0;color:#1b4332;padding:16px;text-align:center;border-radius:8px;margin:16px 0;">
        ${code}
      </div>
      <p style="color:#5b6d63;font-size:13px;">若非本人操作，請忽略此信件。</p>
    </div>
  `;

  if (resendKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ from: fromEmail, to: [to], subject, html })
    });
    if (res.ok) return { sent: true, channel: 'resend' };
    throw new Error(`Resend API error (${res.status})`);
  }

  const smtpHost = process.env.SMTP_HOST || '';
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const smtpUser = process.env.SMTP_USER || '';
  const smtpPass = process.env.SMTP_PASS || '';

  if (smtpHost && smtpUser && smtpPass) {
    const socket = smtpPort === 465
      ? tls.connect({ host: smtpHost, port: smtpPort, servername: smtpHost })
      : net.connect({ host: smtpHost, port: smtpPort });

    await new Promise((resolve, reject) => {
      socket.once('connect', resolve);
      socket.once('secureConnect', resolve);
      socket.once('error', reject);
    });

    try {
      await sendSmtpCmd(socket, null, [220]);
      await sendSmtpCmd(socket, 'EHLO nkust-carbon.local', [250]);
      await sendSmtpCmd(socket, 'AUTH LOGIN', [334]);
      await sendSmtpCmd(socket, Buffer.from(smtpUser).toString('base64'), [334]);
      await sendSmtpCmd(socket, Buffer.from(smtpPass).toString('base64'), [235]);
      await sendSmtpCmd(socket, `MAIL FROM:<${smtpUser}>`, [250]);
      await sendSmtpCmd(socket, `RCPT TO:<${to}>`, [250, 251]);
      await sendSmtpCmd(socket, 'DATA', [354]);
      const msg = [
        `From: "AI 校園個人碳排放" <${smtpUser}>`,
        `To: <${to}>`,
        `Subject: =?UTF-8?B?${Buffer.from(subject).toString('base64')}?=`,
        'MIME-Version: 1.0',
        'Content-Type: text/html; charset=UTF-8',
        '',
        html,
        '.'
      ].join('\r\n');
      await sendSmtpCmd(socket, msg, [250]);
      await sendSmtpCmd(socket, 'QUIT', [221]);
      return { sent: true, channel: 'smtp' };
    } finally {
      socket.destroy();
    }
  }

  return { sent: false, channel: 'unconfigured' };
}
