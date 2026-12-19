import 'dotenv/config';
import { createApp } from './createApp';
import { prisma } from './lib/prisma';

const PORT = parseInt(process.env.PORT || '4000', 10);
const app = createApp();

if (!process.env.VERCEL) {
  const server = app.listen(PORT, () => {
    console.log(JSON.stringify({ level: 'info', message: `PeopleCore API listening on port ${PORT}` }));
  });

  process.on('SIGTERM', async () => {
    server.close();
    await prisma.$disconnect();
    process.exit(0);
  });
}

export default app;
