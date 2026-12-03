cat << 'EOF' > ~/cold_backup.sh
#!/bin/bash
set -e

# ================= [請依實際環境修改以下路徑] =================
MOUNT_POINT="/mnt/cold_backup"
# 你的 Minecraft 熱備份資料夾路徑 (itzg/mc-backup 輸出位置)
MC_HOT_BACKUP_DIR="/path/to/your/mc_backups"
# 你的 Minecraft docker-compose.yml 與設定檔所在資料夾
MC_PROJECT_DIR="/path/to/your/minecraft_server"
# ===============================================================

DATE=$(date +%Y-%m-%d)

echo "=== 1. 檢查並掛載冷備份硬碟 ==="
sudo mkdir -p "$MOUNT_POINT"
if ! mountpoint -q "$MOUNT_POINT"; then
    if sudo mount -L COLD_BACKUP_A "$MOUNT_POINT" 2>/dev/null; then
        echo "已掛載 COLD_BACKUP_A"
    elif sudo mount -L COLD_BACKUP_B "$MOUNT_POINT" 2>/dev/null; then
        echo "已掛載 COLD_BACKUP_B"
    else
        echo "錯誤：找不到 COLD_BACKUP_A 或 COLD_BACKUP_B，請確認硬碟已通電並連接！"
        exit 1
    fi
fi

# 取得該硬碟底層裝置代號 (例如 /dev/sdc) 供最後停轉使用
PART_DEV=$(findmnt -n -o SOURCE "$MOUNT_POINT")
DISK_DEV=$(lsblk -no PKNAME "$PART_DEV" | head -n 1)

SYS_DEST="$MOUNT_POINT/00_system_configs/$DATE"
MC_DEST="$MOUNT_POINT/03_minecraft/$DATE"
sudo mkdir -p "$SYS_DEST" "$MC_DEST"

echo "=== 2. 備份系統核心設定與 Docker 設定檔 ==="
# 匯出目前系統已安裝的套件清單
dpkg --get-selections | sudo tee "$SYS_DEST/installed_packages_$DATE.txt" > /dev/null

# 打包系統關鍵設定與 Minecraft 的 docker-compose / .env
sudo tar -czf "$SYS_DEST/system_and_docker_configs_$DATE.tar.gz" \
    /etc/fstab \
    /etc/netplan \
    /etc/ssh/sshd_config \
    "$MC_PROJECT_DIR/docker-compose.yml" \
    "$MC_PROJECT_DIR/.env" 2>/dev/null || true

echo "=== 3. 複製最新 Minecraft 熱備份壓縮檔 ==="
LATEST_MC=$(ls -t "$MC_HOT_BACKUP_DIR"/*.tgz "$MC_HOT_BACKUP_DIR"/*.tar.gz 2>/dev/null | head -n 1)
if [ -n "$LATEST_MC" ]; then
    echo "正在複製：$LATEST_MC"
    sudo cp "$LATEST_MC" "$MC_DEST/"
else
    echo "警告：在 $MC_HOT_BACKUP_DIR 找不到 .tgz 或 .tar.gz 熱備份檔！"
fi

echo "=== 4. 產生 SHA256 校驗碼防位元衰減 ==="
(cd "$SYS_DEST" && sudo sha256sum * | sudo tee sha256sum.txt > /dev/null)
(cd "$MC_DEST" && sudo sha256sum * | sudo tee sha256sum.txt > /dev/null)

echo "=== 5. 同步快取並安全卸載硬碟 ==="
sync
sudo umount "$MOUNT_POINT"

if [ -n "$DISK_DEV" ] && command -v udisksctl >/dev/null 2>&1; then
    echo "正在讓硬碟 /dev/$DISK_DEV 安全停轉..."
    sudo udisksctl power-off -b "/dev/$DISK_DEV"
fi

echo "=== 冷備份全數完成！請確認硬碟停止轉動後，關閉 12V 電源並拔除 USB ==="
EOF
chmod +x ~/cold_backup.sh
