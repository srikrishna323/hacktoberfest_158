const express = require('express');
const Group = require('../models/Group');
const User = require('../models/User');
const Expense = require('../models/Expense');
const router = express.Router();

// Create group
router.post('/', async (req, res) => {
  try {
    const { name, description, memberIds, createdBy } = req.body;
    const members = memberIds.map(id => ({ user: id }));

    const group = new Group({ name, description, members, createdBy });
    await group.save();
    res.status(201).json(group);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Get all groups for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const groups = await Group.find({ "members.user": req.params.userId });
    res.json(groups);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Get a single group with expenses and members
router.get('/:groupId', async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId)
      .populate('members.user', 'name email')
      .populate('expenses');
    if (!group) return res.status(404).json({ message: 'Group not found' });
    res.json(group);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});
// Calculate balances for a group (equal split MVP)
router.get('/:groupId/balances', async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId)
      .populate('members.user', 'name email')
      .populate('expenses');
    if (!group) return res.status(404).json({ message: 'Group not found' });

    // Prepare member IDs for calculations
    const memberIds = group.members.map(m => m.user._id.toString());
    const balances = {};

    // Initialize balances
    memberIds.forEach(id => balances[id] = 0);

    group.expenses.forEach(exp => {
      // Each member should equally pay share
      const share = exp.amount / memberIds.length;
      memberIds.forEach(id => {
        if (id === exp.payer.toString()) {
          balances[id] += exp.amount - share;
        } else {
          balances[id] -= share;
        }
      });
    });

    // Human readable result
    const result = group.members.map(m => ({
      member: { _id: m.user._id, name: m.user.name, email: m.user.email },
      balance: Math.round(balances[m.user._id.toString()])
    }));

    res.json({ group: group.name, balances: result });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


module.exports = router;
