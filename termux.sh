
#!/data/data/com.termux/files/usr/bin/bash
pkg update -y && pkg upgrade -y
pkg install -y nodejs git ffmpeg
cd $HOME
git clone https://github.com/LGT09/Gaga09XMDpairV1.git || true
cd Gaga09XMDpairV1
cp .env.example .env
npm install
node server.js
