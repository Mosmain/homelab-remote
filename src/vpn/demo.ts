import type { Server, VpnClient } from './model.ts';

export function demo(): VpnClient {
  let servers: Server[] = [
    {name: 'Amsterdam', group: 'Liberty', ping: 0},
    {name: 'Helsinki', group: 'Liberty', ping: 42},
    {name: 'Frankfurt', group: 'Liberty', ping: 68},
  ];
  let node = 'Amsterdam';
  let mode = 'manual';
  return {
    async status() {
      return {at: new Date().toISOString(), node, mode, selector: node,
        delay: servers.find(server => server.name === node)?.ping ?? 0, servers: [...servers]};
    },
    async execute(command) {
      if (command.type === 'direct') {
        node = 'DIRECT';
        mode = 'direct_manual';
        return 'Дом переведён на прямое соединение';
      }
      if (command.type === 'refresh') {
        servers = servers.map(server => ({...server, ping: server.ping || 55}));
        return 'Liberty обновлена · отвечают 3 из 3';
      }
      const target = command.type === 'select' ? servers.find(server => server.name === command.name)
        : servers.filter(server => server.ping > 0).sort((a, b) => a.ping - b.ping)[0];
      if (!target) throw new Error('Сервер отсутствует');
      node = target.name;
      mode = command.type === 'auto' ? 'main' : 'manual';
      return command.type === 'auto' ? 'Включён автоматический выбор' : 'Сервер выбран';
    },
  };
}
