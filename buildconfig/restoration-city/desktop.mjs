import { spawn } from 'node:child_process';
import { networkInterfaces } from 'node:os';
import { createInterface } from 'node:readline/promises';
import { startHost } from './game/host.mjs';

async function chooseAddress() {
  const choices = [...new Set(Object.values(networkInterfaces()).flat()
    .filter(address => address.family === 'IPv4' && !address.internal)
    .map(address => address.address))];
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  try {
    console.log('LearnMon Restoration City\n');
    console.log('1. Play on this computer');
    choices.forEach((address, index) => console.log(`${index + 2}. Host on ${address} (trusted private network)`));
    console.log('0. Exit');
    if (!choices.length) console.log('Connect to a trusted private network to host for friends.');
    while (true) {
      const answer = (await prompt.question('Choose an option [1]: ')).trim() || '1';
      if (answer === '0') return;
      if (answer === '1') return '127.0.0.1';
      const address = choices[Number(answer) - 2];
      if (address) return address;
      console.log('Choose a number from the list.');
    }
  } finally {
    prompt.close();
  }
}

async function main() {
  const address = process.argv.includes('--local') ? '127.0.0.1' : await chooseAddress();
  if (!address) return;
  const running = await startHost({ host: address });
  const url = `http://${address}:${running.address.port}/?room=${running.room}`;
  console.log(`\nJoin at ${url}`);
  console.log('Keep this terminal open while playing. Press Ctrl+C to stop hosting.');
  const browser = spawn('xdg-open', [url], { detached: true, stdio: 'ignore' });
  browser.on('error', () => console.log('Open the join link above in your browser.'));
  browser.on('exit', code => {
    if (code) console.log('Open the join link above in your browser.');
  });
  browser.unref();
}

main().catch(error => {
  console.error(`Could not start the city. ${error.message}`);
  process.exitCode = 1;
});
