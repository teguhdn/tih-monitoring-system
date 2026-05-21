import { Router } from 'express';
import { prisma } from '../prisma.ts';
import { authenticateToken, authorizeRole } from '../middleware/auth.ts';

const router = Router();

// List Programs
router.get('/', authenticateToken, async (req, res) => {
  try {
    const programs = await prisma.program.findMany({
      include: {
        _count: {
          select: { kegiatan: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(programs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching programs' });
  }
});

// Create Program
router.post('/', authenticateToken, authorizeRole(['admin', 'pengelola']), async (req, res) => {
  const { nama_program, jenis_program, tahun, pic, status } = req.body;
  try {
    const program = await prisma.program.create({
      data: {
        nama_program,
        jenis_program,
        tahun: parseInt(tahun),
        pic,
        status
      }
    });
    res.status(201).json(program);
  } catch (error) {
    res.status(500).json({ message: 'Error creating program' });
  }
});

// Update Program
router.put('/:id', authenticateToken, authorizeRole(['admin', 'pengelola']), async (req, res) => {
  const { id } = req.params;
  const { nama_program, jenis_program, tahun, pic, status } = req.body;
  try {
    const program = await prisma.program.update({
      where: { id: parseInt(id) },
      data: {
        nama_program,
        jenis_program,
        tahun: parseInt(tahun),
        pic,
        status
      }
    });
    res.json(program);
  } catch (error) {
    res.status(500).json({ message: 'Error updating program' });
  }
});

// Delete Program
router.delete('/:id', authenticateToken, authorizeRole(['admin', 'pengelola']), async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.program.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: 'Program deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting program' });
  }
});

export default router;
