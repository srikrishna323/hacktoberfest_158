import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';

const getInitials = (name = '') => name.split(' ').map(w => w[0]).join('').toUpperCase();

export default function SplitBillScreen({ navigation }) {
  const [groupName, setGroupName] = useState('');
  const [memberName, setMemberName] = useState('');
  const [members, setMembers] = useState([]);
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [expenses, setExpenses] = useState([]);
  const [splitType, setSplitType] = useState('auto');
  const [manualMode, setManualMode] = useState('rupee');
  const [manualSplits, setManualSplits] = useState({});

  const addMember = () => {
    if (memberName && !members.includes(memberName.trim())) {
      setMembers([...members, memberName.trim()]);
      setMemberName('');
    }
  };

  const addExpense = () => {
    if (amount && paidBy && members.includes(paidBy.trim())) {
      setExpenses([...expenses, { amount: parseFloat(amount), paidBy: paidBy.trim() }]);
      setAmount('');
      setPaidBy('');
    }
  };

  const handleManualSplitChange = (member, value) => {
    setManualSplits({ ...manualSplits, [member]: value.replace(/[^0-9.]/g, '') });
  };

  const calculateBalances = () => {
    if (members.length === 0) {
      Alert.alert("Add Group Members", "Please add at least one group member.");
      return;
    }
    if (expenses.length === 0) {
      Alert.alert("Add Expenses", "Please add at least one expense.");
      return;
    }
    const totalExp = expenses.reduce((acc, curr) => acc + curr.amount, 0);
    const paidTotals = {};
    members.forEach(m => { paidTotals[m] = 0; });
    expenses.forEach(exp => { paidTotals[exp.paidBy] += exp.amount; });

    let balances;
    if (splitType === 'auto') {
      const perMember = totalExp / members.length;
      balances = members.map(m => ({
        member: m,
        owes: (perMember - paidTotals[m]).toFixed(2)
      }));
    } else {
      let manualVals = members.map(m => parseFloat(manualSplits[m]) || 0);
      if (manualMode === 'percent') {
        const percentSum = manualVals.reduce((a, b) => a + b, 0);
        if (Math.abs(percentSum - 100) > 0.01) {
          Alert.alert('Check Manual Percentage', 'Sum of percentages must be 100%');
          return;
        }
        balances = members.map((m, idx) => ({
          member: m,
          owes: ((totalExp * (manualVals[idx] / 100)) - paidTotals[m]).toFixed(2)
        }));
      } else {
        const rupeeSum = manualVals.reduce((a, b) => a + b, 0);
        if (Math.abs(rupeeSum - totalExp) > 0.01) {
          Alert.alert('Check Manual Split', 'Sum of manual rupees must equal the total expense');
          return;
        }
        balances = members.map((m, idx) => ({
          member: m,
          owes: (manualVals[idx] - paidTotals[m]).toFixed(2)
        }));
      }
    }
    navigation.navigate("Settlement", {
      groupName,
      members,
      expenses,
      balances
    });
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ paddingBottom: 36 }}>
      <Text style={styles.header}>💸 Create & Split Group Bills</Text>

      <View style={styles.splitSelector}>
        <TouchableOpacity
          style={[styles.splitOption, splitType === 'auto' && styles.splitOptionActive]}
          onPress={() => setSplitType('auto')}>
          <Text style={splitType === 'auto' ? styles.splitOptionTextActive : styles.splitOptionText}>Auto Split</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.splitOption, splitType === 'manual' && styles.splitOptionActive]}
          onPress={() => setSplitType('manual')}>
          <Text style={splitType === 'manual' ? styles.splitOptionTextActive : styles.splitOptionText}>Manual Split</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.headingSmall}>Group Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Your group name"
          value={groupName}
          onChangeText={setGroupName}
        />
        <View style={styles.row}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="Add member name"
            value={memberName}
            onChangeText={setMemberName}
          />
          <TouchableOpacity style={styles.smallButton} onPress={addMember}>
            <Text style={styles.buttonText}>+</Text>
          </TouchableOpacity>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", marginVertical: 8 }}>
          {members.map(item => (
            <View style={styles.chip} key={item}>
              <Text style={styles.chipAvatar}>{getInitials(item)}</Text>
              <Text style={styles.chipText}>{item}</Text>
            </View>
          ))}
        </View>
        {splitType === 'manual' && (
          <>
            <View style={styles.manualSplitTabs}>
              <TouchableOpacity style={[styles.manualTab, manualMode === 'rupee' && styles.manualTabActive]} onPress={() => setManualMode('rupee')}>
                <Text style={manualMode === 'rupee' ? styles.manualTabTextActive : styles.manualTabText}>Rupees</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.manualTab, manualMode === 'percent' && styles.manualTabActive]} onPress={() => setManualMode('percent')}>
                <Text style={manualMode === 'percent' ? styles.manualTabTextActive : styles.manualTabText}>Percent %</Text>
              </TouchableOpacity>
            </View>
            <View style={{ marginVertical: 10 }}>
              <Text style={styles.headingSmall}>Set each member's share ({manualMode === 'percent' ? '%' : '₹'})</Text>
              {members.map(member => (
                <View style={styles.manualRow} key={member}>
                  <Text style={styles.chipAvatar}>{getInitials(member)}</Text>
                  <Text style={{ flex: 1, color: "#246cc0" }}>{member}</Text>
                  <TextInput
                    style={[styles.input, { width: 90, height: 35, fontSize: 15 }]}
                    keyboardType="numeric"
                    value={manualSplits[member] || ""}
                    onChangeText={val => handleManualSplitChange(member, val)}
                    placeholder={manualMode === 'percent' ? '%' : '₹'}
                  />
                </View>
              ))}
            </View>
          </>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.headingSmall}>Add Expense</Text>
        <View style={styles.row}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="Amount (₹)"
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
          />
        </View>
        <View style={styles.row}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="Paid by (member)"
            value={paidBy}
            onChangeText={setPaidBy}
          />
          <TouchableOpacity style={styles.smallButton} onPress={addExpense}>
            <Text style={styles.buttonText}>Add</Text>
          </TouchableOpacity>
        </View>
        <View>
          {expenses.map((item, idx) => (
            <View style={styles.expenseCard} key={idx}>
              <Text style={{ fontWeight: '600', color: "#358970" }}>₹{item.amount}</Text>
              <Text style={{ fontSize: 14, color: "#444" }}>
                by <Text style={{ fontWeight: '600' }}>{item.paidBy}</Text>
              </Text>
            </View>
          ))}
        </View>
        <TouchableOpacity style={styles.bigButton} onPress={calculateBalances}>
          <Text style={styles.buttonText}>Calculate Balances</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f7fafc", padding: 16 },
  header: { fontSize: 26, fontWeight: '700', marginVertical: 14, color: '#1976d2', textAlign: "center", letterSpacing: 1 },
  splitSelector: { flexDirection: "row", marginVertical: 6, justifyContent: "center" },
  splitOption: { borderRadius: 15, paddingVertical: 6, paddingHorizontal: 18, backgroundColor: "#e3f2fd", marginHorizontal: 4 },
  splitOptionActive: { backgroundColor: "#1976d2" },
  splitOptionText: { color: "#1976d2", fontWeight: "600", fontSize: 15 },
  splitOptionTextActive: { color: "#fff", fontWeight: '700', fontSize: 15 },
  card: { backgroundColor: "#fff", borderRadius: 18, padding: 15, marginVertical: 14, shadowColor: "#1976d2", shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.09, shadowRadius: 14, elevation: 5 },
  headingSmall: { color: "#246cc0", fontWeight: "600", fontSize: 16, marginBottom: 6 },
  input: { borderWidth: 1.5, borderColor: "#a3c9fa", borderRadius: 12, backgroundColor: "#fafdfe", paddingHorizontal: 14, marginVertical: 4, height: 40, fontSize: 16, color: "#333" },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  manualRow: { flexDirection: "row", alignItems: "center", marginBottom: 7, paddingHorizontal: 6 },
  smallButton: { marginLeft: 8, backgroundColor: "#5dade2", paddingVertical: 7, paddingHorizontal: 17, borderRadius: 17, elevation: 2 },
  bigButton: { backgroundColor: '#1976d2', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 20, elevation: 3, alignItems: "center", marginTop: 8 },
  buttonText: { color: "#fff", fontWeight: '700', fontSize: 16, letterSpacing: 1 },
  chip: { backgroundColor: '#e3f2fd', borderRadius: 16, flexDirection: "row", alignItems: "center", marginRight: 8, paddingHorizontal: 8, paddingVertical: 6, marginVertical: 4 },
  chipAvatar: { backgroundColor: "#90caf9", color: "#1976d2", fontWeight: "700", marginRight: 6, borderRadius: 12, paddingHorizontal: 7, paddingVertical: 2 },
  chipText: { fontSize: 15, color: "#1976d2", fontWeight: "600" },
  expenseCard: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#e9f7ef", borderRadius: 10, marginBottom: 5, padding: 9, elevation: 1 },
  manualSplitTabs: { flexDirection: 'row', alignSelf: 'center', marginVertical: 4 },
  manualTab: { paddingVertical: 5, paddingHorizontal: 20, borderRadius: 12, marginHorizontal: 4, backgroundColor: '#e3f2fd' },
  manualTabActive: { backgroundColor: '#1976d2' },
  manualTabText: { color: '#1976d2', fontWeight: "600" },
  manualTabTextActive: { color: '#fff', fontWeight: "700" }
});
