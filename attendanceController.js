const Attendance = require('../models/Attendance');

// Helper to compute hours and deduction
const computeMetrics = (checkIn, checkOut) => {
  const durationMs = new Date(checkOut) - new Date(checkIn);
  const totalHours = Number((durationMs / (1000 * 60 * 60)).toFixed(2));
  
  let status = 'Absent';
  let leaveDeduction = 1;

  if (totalHours >= 8) {
    status = 'Present';
    leaveDeduction = 0;
  } else if (totalHours >= 4) {
    status = 'Half-Day';
    leaveDeduction = 0.5;
  }

  return { workingHours: totalHours, status, leaveDeduction };
};

exports.checkIn = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    let record = await Attendance.findOne({ userId: req.user.id, date: today });

    if (record) {
      return res.status(400).json({ message: 'Already checked in for today.' });
    }

    record = new Attendance({
      userId: req.user.id,
      date: today,
      checkIn: new Date(),
      status: 'Absent' // Updated upon checkout
    });

    await record.save();
    res.status(201).json({ message: 'Check-in successful', record });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.checkOut = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const record = await Attendance.findOne({ userId: req.user.id, date: today });

    if (!record || !record.checkIn) {
      return res.status(400).json({ message: 'No active check-in found for today.' });
    }
    if (record.checkOut) {
      return res.status(400).json({ message: 'Already checked out for today.' });
    }

    const checkOutTime = new Date();
    const metrics = computeMetrics(record.checkIn, checkOutTime);

    record.checkOut = checkOutTime;
    record.workingHours = metrics.workingHours;
    record.status = metrics.status;
    record.leaveDeduction = metrics.leaveDeduction;

    await record.save();
    res.status(200).json({ message: 'Check-out successful', record });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getUserAttendance = async (req, res) => {
  try {
    const records = await Attendance.find({ userId: req.user.id }).sort({ date: -1 });
    res.status(200).json(records);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getAllAttendance = async (req, res) => {
  try {
    const records = await Attendance.find()
      .populate('userId', 'name email role')
      .sort({ date: -1 });
    res.status(200).json(records);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
