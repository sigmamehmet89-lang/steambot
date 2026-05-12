const express = require('express');
const SteamUser = require('steam-user');
const cors = require('cors');

const app = express();

// KRİTİK: Ngrok ve Web sitesi arasındaki tüm engelleri kaldırır
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type']
}));
app.use(express.json());

const aktifBotlar = {};

// Tünel kontrolü için ana sayfa mesajı
app.get('/', (req, res) => {
    res.send("<h1>SteamCloud API Aktif!</h1><p>Ngrok koprusu kuruldu. Paneli kullanabilirsiniz.</p>");
});

// BOT BAŞLATMA KOMUTU
app.post('/api/start-bot', (req, res) => {
    const { username, password, appids } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Kullanici adi veya sifre eksik!" });
    }

    if (aktifBotlar[username]) {
        return res.json({ message: "Bu hesap zaten aktif!" });
    }

    const client = new SteamUser();
    aktifBotlar[username] = { client };

    client.logOn({ accountName: username, password: password });

    client.on('loggedOn', () => {
        console.log(`\n[+] ${username} giris yapti.`);
        const games = appids ? appids.split(',').map(id => parseInt(id.trim())) : [730];
        client.setPersona(SteamUser.EPersonaState.Online);
        client.gamesPlayed(games);
    });

    client.on('steamGuard', (domain, callback) => {
        console.log(`\n⚠️ [${username}] STEAM GUARD KODU LAZIM!`);
        const readline = require('readline').createInterface({ input: process.stdin, output: process.stdout });
        readline.question(`Kodu buraya yaz: `, (code) => {
            callback(code);
            readline.close();
        });
    });

    client.on('error', (err) => {
        console.log(`\n[-] Hata: ${err.message}`);
        delete aktifBotlar[username];
    });

    res.json({ message: "Giris denemesi baslatildi. Guard gerekirse terminale bakin." });
});

app.listen(3000, () => {
    console.log("\n>>> SERVER 3000 PORTUNDA ACILDI");
    console.log(">>> NGROK LINKINI index.html ICINE YAZMAYI UNUTMA!");
});