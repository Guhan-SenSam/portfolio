import net from 'node:net';
import tls from 'node:tls';
import dns from 'node:dns';

const block = (name) => () => { throw new Error(`no-net: ${name} is blocked during the build`); };
globalThis.fetch = block('fetch');
for (const k of ['connect', 'createConnection']) net[k] = block(`net.${k}`);
tls.connect = block('tls.connect');
dns.lookup = block('dns.lookup');
