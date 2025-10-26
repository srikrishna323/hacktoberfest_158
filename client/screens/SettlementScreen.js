import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function SettlementScreen({ route, navigation }) {
  const { groupName, members, expenses, balances } = route.params;
  const [settled, setSettled] = useState({});

  return (
    <View style={styles.container}>
      <Text style={styles.header}>📝 Group Summary</Text>
      <View style={styles.card}>
        <Text style={styles.groupName}>Group: <Text style={{ fontWeight: "700" }}>{groupName}</Text></Text>
        <Text style={styles.subheader}>Members</Text>
        <View style={styles.memberRow}>
          {members.map(item => (
            <Text style={styles.chip} key={item}>{item}</Text>
          ))}
        </View>

        <Text style={[styles.subheader, { marginTop: 12 }]}>Expenses</Text>
        <View>
          {expenses.map((item, idx) => (
            <View style={styles.expenseCard} key={idx}>
              <Text style={{ color: "#1b5e20", fontWeight: "700" }}>₹{item.amount}</Text>
              <Text style={{ fontSize: 14 }}>by <Text style={{ fontWeight: '600' }}>{item.paidBy}</Text></Text>
            </View>
          ))}
        </View>

        <Text style={[styles.subheader, { marginTop: 12 }]}>Balances</Text>
        <View>
          {balances.map((item, idx) => {
            const owes = parseFloat(item.owes);
            const isSettled = settled[item.member];
            return (
              <View style={styles.balanceRow} key={idx}>
                <Text style={styles.balanceItem}>
                  {item.member} {owes >= 0 
                      ? <>owes: <Text style={{color: "#c0392b"}}>₹{owes.toFixed(2)}</Text></>
                      : <>gets back: <Text style={{color: "#27ae60"}}>₹{Math.abs(owes).toFixed(2)}</Text></>
                  } {isSettled ? "(Settled!)" : ""}
                </Text>
                {(owes > 0 && !isSettled) && (
                  <TouchableOpacity
                    style={styles.settleMiniButton}
                    onPress={() => setSettled({ ...settled, [item.member]: true })}>
                    <Text style={styles.settleMiniText}>Settle</Text>
                  </TouchableOpacity>
                )}
              </View>
            )
          })}
        </View>
      </View>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('SplitBill')}>
        <Text style={styles.backButtonText}>⬅️ Back to Group</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 18, backgroundColor: "#f7fafc" },
  header: { fontSize: 25, fontWeight: "700", textAlign: "center", color: "#1976d2" },
  card: { backgroundColor: "#fff", borderRadius: 18, padding: 16, marginVertical: 20, shadowColor: "#1976d2", shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.09, shadowRadius: 10, elevation: 4 },
  groupName: { fontWeight: "600", fontSize: 18, color: "#358970", marginBottom: 6 },
  subheader: { fontWeight: "700", fontSize: 16, color: "#249e75", marginBottom: 2 },
  memberRow: { flexDirection: "row", flexWrap: "wrap", marginBottom: 7 },
  chip: { backgroundColor: '#e3f2fd', borderRadius: 16, marginRight: 8, marginBottom: 7, paddingHorizontal: 12, paddingVertical: 7, color: "#1976d2", fontWeight: "600", fontSize: 15 },
  expenseCard: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#e9f7ef", borderRadius: 10, marginBottom: 3, padding: 10 },
  balanceRow: { flexDirection: "row", alignItems: "center", marginVertical: 4 },
  balanceItem: { fontSize: 16, color: "#215d59", fontWeight: "700", minWidth: 185 },
  settleMiniButton: { backgroundColor: "#1976d2", borderRadius: 10, paddingHorizontal: 18, paddingVertical: 5, marginLeft: 12 },
  settleMiniText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  backButton: { backgroundColor: "#e3f2fd", paddingVertical: 14, borderRadius: 22, marginVertical: 11, alignItems: "center" },
  backButtonText: { color: "#1976d2", fontWeight: "700", fontSize: 17 }
});
