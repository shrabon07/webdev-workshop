<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verification Code</title>
</head>
<body style="margin:0;padding:0;background:#0F172A;font-family:'Segoe UI',Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0F172A;">
        <tr>
            <td align="center" style="padding:40px 16px;">
                <table role="presentation" width="100%" max-width="480" cellpadding="0" cellspacing="0" style="max-width:480px;width:100%;background:rgba(255,255,255,0.06);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,0.15);border-radius:24px;">
                    <tr>
                        <td style="padding:40px 32px;text-align:center;">
                            <div style="font-size:22px;font-weight:800;letter-spacing:-0.5px;background:linear-gradient(90deg,#22D3EE,#A78BFA,#F472B6);-webkit-background-clip:text;background-clip:text;color:transparent;">
                                Shrabon's WebDev Work-Shop
                            </div>
                            <p style="color:#CBD5E1;font-size:15px;line-height:1.6;margin:20px 0 28px;">
                                Your one-time verification code is:
                            </p>
                            <div style="display:inline-block;font-size:34px;font-weight:800;letter-spacing:8px;color:#22D3EE;background:rgba(34,211,238,0.1);border:1px dashed rgba(34,211,238,0.4);padding:16px 28px;border-radius:16px;">
                                {{ $code }}
                            </div>
                            <p style="color:#94A3B8;font-size:13px;line-height:1.6;margin-top:26px;">
                                This code expires in <strong style="color:#E2E8F0;">10 minutes</strong>.
                                If you didn't request this, you can safely ignore this email.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
