import { Router } from "express";
import { prisma } from "../lib/prisma";

const router = Router();

// GET /api/students - get all students
router.get("/", async (req, res) => {
  try {
    const students = await prisma.student.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(students);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch students" });
  }
});

// GET /api/students/:id - get one student
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ message: "Invalid student id" });
      return;
    }

    const student = await prisma.student.findUnique({ where: { id } });
    if (!student) {
      res.status(404).json({ message: "Student not found" });
      return;
    }
    res.json(student);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch student" });
  }
});

// POST /api/students - add a new student
router.post("/", async (req, res) => {
  try {
    const { studentId, fullName, email, phone, department, course, status } = req.body;

    // check that all required fields are given
    if (!studentId || !fullName || !email || !phone || !department || !course) {
      res.status(400).json({ message: "All fields are required" });
      return;
    }

    // status can only be Active or Pending
    const studentStatus = status ?? "Active";
    if (studentStatus !== "Active" && studentStatus !== "Pending") {
      res.status(400).json({ message: "Status must be Active or Pending" });
      return;
    }

    const newStudent = await prisma.student.create({
      data: { studentId, fullName, email, phone, department, course, status: studentStatus },
    });
    res.status(201).json(newStudent);
  } catch (error: any) {
    // P2002 means a unique field (studentId or email) already exists
    if (error.code === "P2002") {
      res.status(409).json({ message: "Student ID or email already exists" });
      return;
    }
    console.error(error);
    res.status(500).json({ message: "Failed to add student" });
  }
});

// PUT /api/students/:id - update a student
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ message: "Invalid student id" });
      return;
    }

    const { studentId, fullName, email, phone, department, course, status } = req.body;

    if (!studentId || !fullName || !email || !phone || !department || !course || !status) {
      res.status(400).json({ message: "All fields are required" });
      return;
    }
    if (status !== "Active" && status !== "Pending") {
      res.status(400).json({ message: "Status must be Active or Pending" });
      return;
    }

    const updatedStudent = await prisma.student.update({
      where: { id },
      data: { studentId, fullName, email, phone, department, course, status },
    });
    res.json(updatedStudent);
  } catch (error: any) {
    if (error.code === "P2025") {
      res.status(404).json({ message: "Student not found" });
      return;
    }
    if (error.code === "P2002") {
      res.status(409).json({ message: "Student ID or email already exists" });
      return;
    }
    console.error(error);
    res.status(500).json({ message: "Failed to update student" });
  }
});

// DELETE /api/students/:id - delete a student
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ message: "Invalid student id" });
      return;
    }

    await prisma.student.delete({ where: { id } });
    res.json({ message: "Student deleted successfully" });
  } catch (error: any) {
    // P2025 means no student with that id exists
    if (error.code === "P2025") {
      res.status(404).json({ message: "Student not found" });
      return;
    }
    console.error(error);
    res.status(500).json({ message: "Failed to delete student" });
  }
});

export default router;