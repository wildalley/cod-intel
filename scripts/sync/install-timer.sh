#!/usr/bin/env bash
# Install per-user units only. The project and its dependencies must be trusted.
set -euo pipefail
cd "$(dirname "$0")/../.."
root=$(pwd -P)
units="${XDG_CONFIG_HOME:-$HOME/.config}/systemd/user"
export XDG_RUNTIME_DIR="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}"
systemctl --user is-active --quiet timers.target
python3 -c 'import lxml.html'
node_dir=$(dirname "$(command -v node)")
mkdir -p "$units"
for ext in service timer; do
  file="$units/cod-intel-sync.$ext"
  if [[ -e "$file" ]] && ! grep -Fxq "# Managed by $root/scripts/sync/install-timer.sh" "$file"; then
    echo "Unit already exists: $file" >&2
    exit 1
  fi
done
cat > "$units/cod-intel-sync.service" <<UNIT
# Managed by $root/scripts/sync/install-timer.sh
[Unit]
Description=Refresh COD Intel public game data
ConditionPathExists=$root/scripts/sync/run.py

[Service]
Type=oneshot
WorkingDirectory=$root
Environment="PATH=$node_dir:/usr/local/bin:/usr/bin:/bin"
ExecStart=/usr/bin/python3 -B scripts/sync/run.py
TimeoutStartSec=20min
Nice=10
NoNewPrivileges=yes
UNIT
cat > "$units/cod-intel-sync.timer" <<UNIT
# Managed by $root/scripts/sync/install-timer.sh
[Unit]
Description=Daily COD Intel data refresh

[Timer]
OnCalendar=*-*-* 11:17:00 Asia/Shanghai
Persistent=true

[Install]
WantedBy=timers.target
UNIT
systemctl --user daemon-reload
systemctl --user enable --now cod-intel-sync.timer
systemctl --user list-timers cod-intel-sync.timer
