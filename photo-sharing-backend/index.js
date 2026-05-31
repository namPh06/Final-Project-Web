const express = require("express");
const path = require("path");
const cors = require("cors");
const app = express();
const dbConnect = require("./db/dbConnect");

const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const AdminRouter = require("./routes/adminRouter");
const RegistrationRouter = require("./routes/registrationRouter");

dbConnect();

app.use(cors());
app.use(express.json());

// Serve uploaded images first, then the seed images used by the React app.
app.use("/images", express.static(path.join(__dirname, "images")));
app.use(
  "/images",
  express.static(path.join(__dirname, "..", "photo-sharing-frontend", "public", "images")),
);

// Public routes (no auth required)
app.use("/admin", AdminRouter);
app.use("/", RegistrationRouter);

// Protected routes (auth enforced inside each router)
app.use("/user", UserRouter);
app.use("/", PhotoRouter);

app.get("/", (request, response) => {
  response.send({ message: "Hello from photo-sharing app API!" });
});

const port = process.env.PORT || 8081;

app.listen(port, () => {
  console.log(`server listening on port ${port}`);
});
