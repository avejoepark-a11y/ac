const mongoose = require("mongoose");
const Student = require("../models/Student");

function validateId(req, res, next, id) {
  if (!mongoose.isObjectIdOrHexString(id)) return res.status(400).json({ message: "Invalid student record ID." });
  next();
}

function validateInput(req, res, next) {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) return res.status(400).json({ message: "Please provide student details." });
  for (const field of ["name", "course", "email"]) {
    if (typeof body[field] !== "string" || !body[field].trim()) return res.status(400).json({ message: `${field} is required and must be text.` });
  }
  if (!["string", "number"].includes(typeof body.yearLevel) || !String(body.yearLevel).trim() || !Number.isInteger(Number(body.yearLevel))) {
    return res.status(400).json({ message: "Year level must be a whole number from 1 to 6." });
  }
  if (body.contact !== undefined && typeof body.contact !== "string") return res.status(400).json({ message: "Contact must be text." });
  req.studentData = { name: body.name, course: body.course, yearLevel: Number(body.yearLevel), email: body.email, contact: body.contact || "" };
  next();
}

async function list(req, res) {
  res.json(await Student.find().sort({ createdAt: -1, _id: -1 }));
}

async function read(req, res) {
  const student = await Student.findById(req.params.id);
  if (!student) return res.status(404).json({ message: "Student not found." });
  res.json(student);
}

async function create(req, res) {
  const student = await Student.create(req.studentData);
  res.location(`/students/${student.id}`).status(201).json(student);
}

async function update(req, res) {
  const student = await Student.findByIdAndUpdate(req.params.id, { $set: req.studentData }, { returnDocument: "after", runValidators: true });
  if (!student) return res.status(404).json({ message: "Student not found." });
  res.json(student);
}

async function remove(req, res) {
  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) return res.status(404).json({ message: "Student not found." });
  res.status(204).end();
}

module.exports = { validateId, validateInput, list, read, create, update, remove };
