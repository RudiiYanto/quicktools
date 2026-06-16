import asyncio
import sys
# add backend to path
sys.path.append('d:/Usaha/backend')
from routers.network import do_icmp_ping

print("Pinging 10.0.2.2 ms:")
res = do_icmp_ping('10.0.2.2')
print("Result:", res)
