# <strong>📁 Install Directory</strong>
<b>Download the repository file by cloning the URL Link and pasting it into terminal.<br>
OR, you can just directly copy it from here as CLI and paste it into terminal session.<br>
```
sudo apt update -y
git clone https;//github.com/aribannawar/~otpverify-flowlearning.git
```
#
# <strong>⚙️ Usage</strong>
<b>1️⃣ After completing the download, go to the following repo directory and create a ***.env*** file.

```
PORT=3000

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=YOUR_GMAIL
SMTP_PASS=YOUR_GMAIL_APP_PASSWORD

FROM_EMAIL=Same_as_SMTPuser/Your_Gmail

OTP_PEPPER=749d0bdc1db43b4ea0621004cb3148177f704126f1a877ee1c8618a6334660a3
```
<br>
📝Note: Put Your Gmail address in SMTP_USER that will be used as OTP simulation mail or simply sender email address. Same will be applied for FROM_EMAIL. 
<br>

<br>
2️⃣ After creating the .env file, start the server.

```
node server.js
```
>You will see output result like the following:

```
◇ injected env (7) from .env
--------------------------------
 Email Verification Server
--------------------------------
Server: http://127.0.0.1:3000
Status: Running
```
<br>

<br>
3️⃣ Excellent! Our Server has started running successfully and it's working as backend. Now keep the terminal session running and open another terminal session. Don't quit or close the terminal. On the other terminal, 
