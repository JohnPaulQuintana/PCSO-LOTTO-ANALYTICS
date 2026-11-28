require("dotenv").config();

const app = require("./src/app");

const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`PCSO Lotto API running at http://localhost:${PORT}`);
});
