
const express = require('express');
const Expense = require('../models/Expense');
const Group = require('../models/Group');
const router = express.Router();

// Add expense to group
router.post('/', async (req, res) => {
  try {
    const { description, amount, payer, groupId } = req.body;
    const expense = new Expense({
      description,
      amount,
      payer,
      group: groupId,
      splitType: 'equal' // Only equal split for MVP
    });
    await expense.save();
    await Group.findByIdAndUpdate(groupId, { $push: { expenses: expense._id } });

    res.status(201).json(expense);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Get expenses for a group
router.get('/group/:groupId', async (req, res) => {
  try {
    const expenses = await Expense.find({ group: req.params.groupId });
    res.json(expenses);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
