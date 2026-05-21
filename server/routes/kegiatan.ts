import { Router } from 'express';
import { prisma } from '../prisma.ts';
import { authenticateToken, authorizeRole, AuthRequest } from '../middleware/auth.ts';

const router = Router();

// List Kegiatan
router.get('/', authenticateToken, async (req, res) => {
  try {
    const kegiatan = await prisma.kegiatan.findMany({
      include: {
        program: {
          select: { nama_program: true }
        }
      },
      orderBy: { tanggal_mulai: 'asc' }
    });
    res.json(kegiatan);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching kegiatan' });
  }
});

// Create Kegiatan
router.post('/', authenticateToken, authorizeRole(['admin', 'pengelola']), async (req, res) => {
  const { 
    program_id, nama_kegiatan, metode_kegiatan, nama_mitra, lokasi_kegiatan,
    link_kegiatan, pic, tanggal_mulai, tanggal_selesai, jam_mulai, jam_selesai,
    target_peserta_online, realisasi_peserta_online,
    target_peserta_offline, realisasi_peserta_offline,
    progres, status, output_kegiatan, kendala, tindak_lanjut 
  } = req.body;
  
  const tpOnline = parseInt(target_peserta_online) || 0;
  const rpOnline = parseInt(realisasi_peserta_online) || 0;
  const tpOffline = parseInt(target_peserta_offline) || 0;
  const rpOffline = parseInt(realisasi_peserta_offline) || 0;

  try {
    const kegiatan = await prisma.kegiatan.create({
      data: {
        program_id: parseInt(program_id),
        nama_kegiatan,
        metode_kegiatan: metode_kegiatan || 'offline',
        nama_mitra,
        lokasi_kegiatan,
        link_kegiatan,
        pic,
        tanggal_mulai: new Date(tanggal_mulai),
        tanggal_selesai: new Date(tanggal_selesai),
        jam_mulai: jam_mulai || '09:00',
        jam_selesai: jam_selesai || '17:00',
        target_peserta_online: tpOnline,
        realisasi_peserta_online: rpOnline,
        target_peserta_offline: tpOffline,
        realisasi_peserta_offline: rpOffline,
        total_target_peserta: tpOnline + tpOffline,
        total_realisasi_peserta: rpOnline + rpOffline,
        progres: parseFloat(progres) || 0,
        status,
        output_kegiatan,
        kendala,
        tindak_lanjut
      }
    });
    res.status(201).json(kegiatan);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating kegiatan' });
  }
});

// Update Kegiatan
router.put('/:id', authenticateToken, authorizeRole(['admin', 'pengelola']), async (req, res) => {
  const { id } = req.params;
  const { 
    program_id, nama_kegiatan, metode_kegiatan, nama_mitra, lokasi_kegiatan,
    link_kegiatan, pic, tanggal_mulai, tanggal_selesai, jam_mulai, jam_selesai,
    target_peserta_online, realisasi_peserta_online,
    target_peserta_offline, realisasi_peserta_offline,
    progres, status, output_kegiatan, kendala, tindak_lanjut 
  } = req.body;
  
  const tpOnline = parseInt(target_peserta_online) || 0;
  const rpOnline = parseInt(realisasi_peserta_online) || 0;
  const tpOffline = parseInt(target_peserta_offline) || 0;
  const rpOffline = parseInt(realisasi_peserta_offline) || 0;

  try {
    const kegiatan = await prisma.kegiatan.update({
      where: { id: parseInt(id) },
      data: {
        program_id: parseInt(program_id),
        nama_kegiatan,
        metode_kegiatan: metode_kegiatan || 'offline',
        nama_mitra,
        lokasi_kegiatan,
        link_kegiatan,
        pic,
        tanggal_mulai: new Date(tanggal_mulai),
        tanggal_selesai: new Date(tanggal_selesai),
        jam_mulai: jam_mulai || '09:00',
        jam_selesai: jam_selesai || '17:00',
        target_peserta_online: tpOnline,
        realisasi_peserta_online: rpOnline,
        target_peserta_offline: tpOffline,
        realisasi_peserta_offline: rpOffline,
        total_target_peserta: tpOnline + tpOffline,
        total_realisasi_peserta: rpOnline + rpOffline,
        progres: parseFloat(progres) || 0,
        status,
        output_kegiatan,
        kendala,
        tindak_lanjut
      }
    });
    res.json(kegiatan);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating kegiatan' });
  }
});

// Delete Kegiatan
router.delete('/:id', authenticateToken, authorizeRole(['admin', 'pengelola']), async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.kegiatan.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: 'Kegiatan deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting kegiatan' });
  }
});

// Statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const totalPrograms = await prisma.program.count();
    const totalKegiatan = await prisma.kegiatan.count();
    const activeKegiatan = await prisma.kegiatan.count({ where: { status: 'on_progress' } });
    const finishedKegiatan = await prisma.kegiatan.count({ where: { status: 'done' } });
    
    // Programs created this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const programsThisMonth = await prisma.program.count({
      where: { createdAt: { gte: startOfMonth } }
    });

    // Average progress of active kegiatan
    const avgProgressResult = await prisma.kegiatan.aggregate({
      _avg: { progres: true },
      where: { status: 'on_progress' }
    });
    const avgProgress = avgProgressResult._avg.progres || 0;

    // Overall completion rate
    const completionRate = totalKegiatan > 0 ? Math.round((finishedKegiatan / totalKegiatan) * 100) : 0;
    
    // Statistics for methods
    const onlineKegiatan = await prisma.kegiatan.count({ where: { metode_kegiatan: 'online' } });
    const offlineKegiatan = await prisma.kegiatan.count({ where: { metode_kegiatan: 'offline' } });
    const hybridKegiatan = await prisma.kegiatan.count({ where: { metode_kegiatan: 'hybrid' } });
    
    // Total Mitra (Collaboration)
    const mitraCollaboration = await prisma.kegiatan.count({
      where: { nama_mitra: { not: null } }
    });

    const totalPesertaResult = await prisma.kegiatan.aggregate({
      _sum: { total_realisasi_peserta: true }
    });
    
    const recentKegiatan = await prisma.kegiatan.findMany({
      take: 5,
      orderBy: { updatedAt: 'desc' },
      include: { program: { select: { nama_program: true } } }
    });

    // Upcoming events (starting in next 7 days)
    const now = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(now.getDate() + 7);
    
    const upcomingKegiatan = await prisma.kegiatan.findMany({
      where: {
        tanggal_mulai: {
          gte: now,
          lte: nextWeek
        }
      },
      orderBy: { tanggal_mulai: 'asc' },
      include: { program: { select: { nama_program: true } } }
    });

    res.json({
      totalPrograms,
      totalKegiatan,
      activeKegiatan,
      finishedKegiatan,
      totalPeserta: totalPesertaResult._sum.total_realisasi_peserta || 0,
      programsThisMonth,
      avgProgress: Math.round(avgProgress),
      completionRate,
      onlineKegiatan,
      offlineKegiatan,
      hybridKegiatan,
      mitraCollaboration,
      recentKegiatan,
      upcomingKegiatan
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ message: 'Error fetching stats', error: error instanceof Error ? error.message : String(error) });
  }
});

export default router;
