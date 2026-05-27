import bodyParser from "body-parser";
import express from "express";

const api = express.Router();
api.use(bodyParser.json());

api.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl}`);
  next();
});

api.get("/", (req, res) => {
  res.json({ message: "Hello, world!", num: 193 });
});

api.get("/text", (req, res) => {
  res.send("Hello, world!");
});

const NAMES = [
  ["Michael", "Chang"], ["Rudolf", "Schraml"], ["Hannes", "Obermoser"]
];
const STUDENTS = Object.fromEntries(NAMES.map(([givenName, surname]) => {
  let userId = (givenName[0] + surname).toLowerCase();
  return [userId, { userId, givenName, surname, dept: null, unitsCompleted: 0, isAlum: false }];
}));

api.get("/students", (req, res) => {
  let students = Object.values(STUDENTS);
  let query = req.query.filter;
  if (query) {
    query = query.toLowerCase();
    students = students.filter(s => `${s.givenName} ${s.surname}`.toLowerCase().includes(query));
  }
  res.json({ students: students.map(({ userId, givenName, surname }) => ({ userId, givenName, surname })) });
});

api.use("/students/:userId", (req, res, next) => {
  let userId = req.params.userId;
  let student = STUDENTS[userId];
  if (!student) {
    res.status(404).json({ error: `Can't find student ${userId}` });
    return;
  }
  next();
});

api.get("/students/:userId", (req, res) => {
  let student = STUDENTS[req.params.userId];
  res.json(student);
});

api.patch("/students/:userId", (req, res) => {
  let student = STUDENTS[req.params.userId];
  if ("dept" in req.body) {
    if (student.dept && student.dept !== req.body.dept) {
      res.status(400).json({ error: `${student.userId} already declared ${student.dept}` });
      return;
    }
    student.dept = req.body.dept.toUpperCase();
  }
  if ("unitsCompleted" in req.body) {
    student.unitsCompleted = req.body.unitsCompleted;
  }
  res.json(student);
});

api.get("/students/:userId/courses", (req, res) => {
  res.json({ courses: [
    { code: "CS107", units: 5 }, { code: "CS193X", units: 3 }
  ] });
});

api.post("/students/:userId/graduate", (req, res) => {
  let student = STUDENTS[req.params.userId];
  if (student.isAlum) res.status(400).json({ error: `${student.userId} already graduated` });
  else if (!student.dept) res.status(400).json({ error: `${student.userId} hasn't declared yet` });
  else if (student.unitsCompleted < 180) res.status(400).json({ error: `${student.userId} doesn't have enough units` });
  else {
    student.isAlum = true;
    res.json({ success: true });
  }
});

api.get("/protected", (req, res) => {
  res.status(403).json({ error: "You aren't allowed" });
});

export default (app) => {
  app.set("json spaces", 2);
  app.use("/api", api);
};
