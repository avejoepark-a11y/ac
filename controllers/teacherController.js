const mongoose = require("mongoose");
const Teacher = require("../models/Teacher");

function validateId(req, res, next, id) {
  if (!mongoose.isObjectIdOrHexString(id)) return res.status(400).json({ message: "Invalid teacher record ID." });
  next();
}

function validateInput(req, res, next) {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) return res.status(400).json({ message: "Please provide teacher details." });
  for (const field of ["name", "email", "subject", "department"]) {
    if (typeof body[field] !== "string" || !body[field].trim()) return res.status(400).json({ message: `${field} is required and must be text.` });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) return res.status(400).json({ message: "Please provide a valid email address." });
  req.teacherData = { name: body.name, email: body.email, subject: body.subject, department: body.department };
  next();
}

async function list(req, res) {
  res.json(await Teacher.find().sort({ createdAt: -1, _id: -1 }));
}

async function read(req, res) {
  const teacher = await Teacher.findById(req.params.id);
  if (!teacher) return res.status(404).json({ message: "Teacher not found." });
  res.json(teacher);
}

async function create(req, res) {
  const teacher = await Teacher.create(req.teacherData);
  res.location(`/teachers/${teacher.id}`).status(201).json(teacher);
}

async function update(req, res) {
  const teacher = await Teacher.findByIdAndUpdate(req.params.id, { $set: req.teacherData }, { returnDocument: "after", runValidators: true });
  if (!teacher) return res.status(404).json({ message: "Teacher not found." });
  res.json(teacher);
}

async function remove(req, res) {
  const teacher = await Teacher.findByIdAndDelete(req.params.id);
  if (!teacher) return res.status(404).json({ message: "Teacher not found." });
  res.status(204).end();
}

module.exports = { validateId, validateInput, list, read, create, update, remove };
