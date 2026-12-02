import app from "./app";
import config from "./config";
import { initDB } from "./db";
const port = config.port;

const main = async () => {
  try {
    await initDB();
    app.listen(port, () => {
      console.log(`EventHive app listening on port ${port}`);
    });
  } catch (err) {
    console.log("Error in starting the server:", err);
  }
};

main();
