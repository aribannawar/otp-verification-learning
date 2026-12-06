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

>📝Note: Put Your Gmail address in SMTP_USER that will be used as OTP simulation mail or simply sender email address. Same will be applied for FROM_EMAIL. Then put your Gmail app password as SMTP_PASS.

<br>

**[not the Gmail account password; Go to settings, turn on 2FA & then search for "App Password". You will see it appears at the top. Tap on it and create a password. Name the app as 'Gmail' and then it will generate 6 digits of letter codes. Copy it and paste it as SMTP_PASS. That's it! This is your App password]**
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
3️⃣ Excellent! Our Server has started running successfully and it's working as backend. Now keep the terminal session running and open another terminal session. Don't quit or close the terminal. On the other terminal, write down the following command to request an OTP mail 📥. It will send the verification code email to our receiver/receipent inbox.

```
curl -X POST http://127.0.0.1:3000/api/otp/request \
-H "Content-Type: application/json" \
-d '{"email":"Receipent_gmail.com"}'
```
>📝Note: Put Receiver Gmail as Receipent in the "Receipent_gmail.com".

<br>
<br>
4️⃣ Congratulations! You just received an email containing OTP verification code. Now go to web browser and enter <a href="http://127.0.0.1:3000/verify">http://127.0.0.1:3000/verify</a> and paste that received OTP code here and click verify button ✅. This is the verification code page from our project directory 'verify.html' . <br>

<br>

![Verification](https://img.shields.io/badge/Verification-Complete-008000)If the code is correct then it will be animated as green tick 'verificaton complete' and you will see verification completed.
<br>
![Verification](https://img.shields.io/badge/Verification-Failed-FF0000)If the code is wrong or you put wrong code, then it will appear as red coded animated 'verificaton failed'.
