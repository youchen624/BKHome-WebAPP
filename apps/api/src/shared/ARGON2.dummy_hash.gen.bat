node -e "import('argon2').then(a => a.hash('dummy_password', { type: a.argon2id, memoryCost: 65536, timeCost: 3, parallelism: 4 }).then(console.log))"
pause
