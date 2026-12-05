// Etat de la machine : memoire graphique, rendus en cours (tous outils confondus), processus qui gardent
// beaucoup de memoire graphique sans travailler. Le Studio signale ; il n'arrete jamais seul ce qu'il n'a pas lance.
import { execFile } from 'node:child_process';
import path from 'node:path';
import { ESSAI } from './store.mjs';

const PS = `
$ErrorActionPreference='SilentlyContinue'
$mem=@{}; (Get-Counter '\\GPU Process Memory(*)\\Dedicated Usage').CounterSamples | % { if($_.InstanceName -match 'pid_(\\d+)'){ $mem[$matches[1]] = [math]::Max([double]$mem[$matches[1]], $_.CookedValue) } }
$use=@{}; (Get-Counter '\\GPU Engine(*)\\Utilization Percentage').CounterSamples | % { if($_.InstanceName -match 'pid_(\\d+)'){ $use[$matches[1]] = [double]$use[$matches[1]] + $_.CookedValue } }
$procs = Get-CimInstance Win32_Process | ? { $_.Name -match '^(node|python|pythonw|py|chrome|ffmpeg|blender)' -or ($mem[[string]$_.ProcessId] -gt 300MB) }
$out = foreach($p in $procs){ $id=[string]$p.ProcessId; [pscustomobject]@{ pid=$p.ProcessId; ppid=$p.ParentProcessId; name=$p.Name; cmd=([string]$p.CommandLine); memMiB=[math]::Round([double]$mem[$id]/1MB); gpuPct=[math]::Round([double]$use[$id],1); cpuSec=[math]::Round(($p.KernelModeTime+$p.UserModeTime)/1e7,1) } }
$g = (& nvidia-smi --query-gpu=memory.used,memory.total,utilization.gpu,name --format=csv,noheader,nounits) 2>$null
[pscustomobject]@{ gpu=[string]$g; procs=@($out) } | ConvertTo-Json -Depth 4 -Compress
`;

let last = { at: 0, gpu: null, renderProcs: [], holders: [], error: 'première mesure en cours' };
const activity = new Map(); // pid -> { cpuSec, lastActive }
let busy = false;

export function snapshot() { return last; }

export function refresh() {
  if (busy) return; busy = true;
  execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', PS], { windowsHide: true, timeout: 30000, maxBuffer: 1 << 25 }, (err, stdout) => {
    busy = false;
    const now = Date.now();
    let j; try { j = JSON.parse(stdout); } catch { last = { ...last, at: now, error: 'mesure impossible (' + (err?.message || 'réponse illisible').slice(0, 120) + ')' }; return; }
    const g = String(j.gpu || '').split(',').map(s => s.trim());
    const gpu = g.length >= 2 && !isNaN(+g[0]) ? { usedMiB: +g[0], totalMiB: +g[1], pct: +g[2] || 0, name: g[3] || '' } : null;
    const procs = Array.isArray(j.procs) ? j.procs : j.procs ? [j.procs] : [];
    const essai = ESSAI.toLowerCase();
    const renderProcs = procs.filter(p => /^node/i.test(p.name) && /render\.mjs/.test(p.cmd) && !/chunk-runner/.test(p.cmd) && !p.cmd.toLowerCase().includes(essai) && !p.cmd.toLowerCase().includes(essai.replace(/\\/g, '/')))
      .map(p => ({ pid: p.pid, what: (p.cmd.match(/episodes\/([^/\\]+)/) || [])[1] || '?', range: (+((p.cmd.match(/--t0 ([\d.]+)/) || [])[1] || 0)).toFixed(1) + '–' + ((p.cmd.match(/--t1 ([\d.]+)/) || [])[1] ? (+p.cmd.match(/--t1 ([\d.]+)/)[1]).toFixed(1) : 'fin') + ' s' }));
    const seen = new Set();
    const holders = [];
    for (const p of procs) {
      seen.add(p.pid);
      const a = activity.get(p.pid) || { cpuSec: p.cpuSec, lastActive: now, since: now };
      if (p.gpuPct > 1 || p.cpuSec - a.cpuSec > 0.5) a.lastActive = now;
      a.cpuSec = p.cpuSec; activity.set(p.pid, a);
      if (p.memMiB >= 1024) {
        const idleMin = Math.floor((now - a.lastActive) / 60000);
        const system = /^(dwm|explorer|csrss|system)/i.test(p.name);
        holders.push({ pid: p.pid, name: p.name, memMiB: p.memMiB, gpuPct: p.gpuPct, idleMin, cmd: p.cmd.replace(/\s+/g, ' ').slice(0, 260), suspect: !system && idleMin >= 10 });
      }
    }
    for (const k of activity.keys()) if (!seen.has(k)) activity.delete(k);
    holders.sort((a, b) => b.memMiB - a.memMiB);
    last = { at: now, gpu, renderProcs, holders, error: gpu ? '' : 'nvidia-smi ne répond pas' };
  });
}
