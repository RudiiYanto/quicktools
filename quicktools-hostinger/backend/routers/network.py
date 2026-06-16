import platform
import re
import socket
import asyncio

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from urllib.parse import urlparse

router = APIRouter()

class PingRequest(BaseModel):
    host: str

class PingResponse(BaseModel):
    host: str
    ip: str
    status: str
    icmp_latency_ms: float | None = None
    http_status_code: int | None = None
    http_latency_ms: float | None = None
    details: str | None = None

def get_domain_and_ip(host_or_url: str):
    parsed = urlparse(host_or_url)
    if parsed.netloc:
        domain = parsed.netloc
    else:
        domain = host_or_url.replace("http://", "").replace("https://", "").split("/")[0]
        
    try:
        ip = socket.gethostbyname(domain)
        return domain, ip
    except socket.gaierror:
        return domain, None

async def do_icmp_ping(ip: str):
    is_windows = platform.system().lower() == 'windows'
    
    if is_windows:
        command = ['ping', '-n', '1', '-w', '2000', ip]
    else:
        command = ['ping', '-c', '1', '-W', '2', ip]
    
    try:
        process = await asyncio.create_subprocess_exec(
            *command,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.STDOUT
        )
        stdout, _ = await asyncio.wait_for(process.communicate(), timeout=5)
        output = stdout.decode(errors='ignore')
        
        match = re.search(r'time[=<]([0-9.]+)\s*ms', output, re.IGNORECASE)
        if match:
            return float(match.group(1))
            
        return None
    except Exception as e:
        print(f"[PING] ICMP error for {ip}: {e}")
        return None

async def do_tcp_ping(ip: str, port: int = 80):
    """Fallback: measure latency via TCP connect to port 80 or 443"""
    try:
        start = asyncio.get_event_loop().time()
        _, writer = await asyncio.wait_for(
            asyncio.open_connection(ip, port), timeout=3
        )
        elapsed = (asyncio.get_event_loop().time() - start) * 1000
        writer.close()
        try:
            await writer.wait_closed()
        except Exception:
            pass
        return round(elapsed, 2)
    except Exception:
        return None

@router.post("/ping", response_model=PingResponse)
async def ping_monitor(req: PingRequest):
    print(f"[PING] Received ping request for host: {req.host}")
    # Offload the blocking DNS resolution to a thread
    domain, ip = await asyncio.to_thread(get_domain_and_ip, req.host)
    print(f"[PING] Resolved {req.host} -> domain={domain}, ip={ip}")
    
    if not ip:
        return PingResponse(
            host=domain,
            ip="",
            status="DOWN",
            icmp_latency_ms=None,
            http_status_code=None,
            http_latency_ms=None,
            details="Unable to resolve host"
        )
        
    # Try ICMP ping first
    icmp_lat = await do_icmp_ping(ip)
    print(f"[PING] ICMP result for {ip}: {icmp_lat}")
    
    # If ICMP fails, try TCP ping as fallback (port 80, then 443)
    tcp_lat = None
    if icmp_lat is None:
        print(f"[PING] ICMP failed, trying TCP fallback for {ip}")
        tcp_lat = await do_tcp_ping(ip, 80)
        if tcp_lat is None:
            tcp_lat = await do_tcp_ping(ip, 443)
        print(f"[PING] TCP result for {ip}: {tcp_lat}")
    
    # Use whichever succeeded
    latency = icmp_lat if icmp_lat is not None else tcp_lat
    status = "UP" if latency is not None else "DOWN"
    
    method = "ICMP" if icmp_lat is not None else ("TCP" if tcp_lat is not None else "None")
    print(f"[PING] Final result: status={status}, latency={latency}, method={method}")
    
    return PingResponse(
        host=domain,
        ip=ip,
        status=status,
        icmp_latency_ms=round(latency, 2) if latency else None,
        http_status_code=None,
        http_latency_ms=None,
        details=f"Connected via {method}" if status == "UP" else "Host unreachable or timed out"
    )

@router.post("/dns")
async def dns_lookup(req: PingRequest):
    domain, ip = await asyncio.to_thread(get_domain_and_ip, req.host)
    if not ip:
        raise HTTPException(status_code=400, detail="Unable to resolve host")
        
    try:
        aliases, ips = [], [ip]
        try:
            name, aliases, ips = await asyncio.to_thread(socket.gethostbyname_ex, domain)
        except:
            pass
            
        return {
            "domain": domain,
            "main_ip": ip,
            "aliases": aliases,
            "ips": ips
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
