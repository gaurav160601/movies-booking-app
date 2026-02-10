const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const app = require("./app");

const PORT = process.env.PORT || 3000;



try {
  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  server.on("error", (err) => {
    console.error("Server Error:", err);
  });
} catch (err) {
  console.error("Startup Error:", err);
}
