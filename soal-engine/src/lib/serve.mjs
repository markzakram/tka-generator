/**
 * Pembuka server lokal yang tahan port bentrok.
 *
 * Gagal dengan EADDRINUSE lalu berhenti adalah kegagalan yang tidak perlu:
 * penyebabnya hampir selalu sisa proses dari percobaan sebelumnya, dan yang
 * dibutuhkan pengguna cuma satu port yang kosong. Jadi port berikutnya dicoba
 * otomatis, dan nomor yang benar-benar dipakai dilaporkan apa adanya.
 */
export async function dengarkan(server, { port, host = "127.0.0.1", coba = 12 } = {}) {
  for (let i = 0; i < coba; i++) {
    const kandidat = port + i;
    try {
      await new Promise((resolve, reject) => {
        const onError = (err) => {
          server.removeListener("listening", onOk);
          reject(err);
        };
        const onOk = () => {
          server.removeListener("error", onError);
          resolve();
        };
        server.once("error", onError);
        server.once("listening", onOk);
        server.listen(kandidat, host);
      });
      return { port: kandidat, bergeser: i > 0, asal: port };
    } catch (err) {
      if (err?.code !== "EADDRINUSE") throw err;
      // Port terpakai — coba berikutnya.
    }
  }

  throw new Error(
    `Port ${port} sampai ${port + coba - 1} semuanya terpakai.\n` +
      `Hentikan server lama, atau tentukan port sendiri: --port 8080`,
  );
}
