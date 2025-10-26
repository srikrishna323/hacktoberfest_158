import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import axios from 'axios';

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [result, setResult] = useState('');

  const api = axios.create({
    baseURL: 'http://192.168.10.34:5000/api',
    timeout: 5000,
  });

  const handleRegister = async () => {
    if (!name || !email || !password) return setResult("Please fill all fields.");
    if (!email.includes('@')) return setResult("Please enter a valid email.");
    try {
      await api.post('/auth/register', { name, email, password });
      setResult("Registered! Redirecting...");
      setTimeout(() => {
        navigation.navigate('SplitBill');
      }, 700);
    } catch (err) {
      setResult('Error: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>📝 Register for Smart Split</Text>
      <TextInput style={styles.input} placeholder="Name" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
      <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <TouchableOpacity style={styles.button} onPress={handleRegister}><Text style={styles.buttonText}>Register</Text></TouchableOpacity>
      {!!result && <Text style={styles.result}>{result}</Text>}
      <TouchableOpacity style={styles.outlineButton} onPress={() => navigation.navigate('Login')}>
        <Text style={styles.outlineButtonText}>Already registered? Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: "#f7fafc", padding: 24 },
  header: { fontSize: 23, fontWeight: '700', color: '#1976d2', marginBottom: 19 },
  input: { borderColor: '#90caf9', borderWidth: 2, borderRadius: 16, width: "90%", height: 42, paddingHorizontal: 14, fontSize: 16, backgroundColor: '#fff', marginBottom: 8 },
  button: { backgroundColor: '#1976d2', paddingVertical: 10, paddingHorizontal: 56, borderRadius: 20, elevation: 2, marginVertical: 10 },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 17, letterSpacing: 1 },
  outlineButton: { borderWidth: 2, borderColor: "#1976d2", paddingVertical: 9, paddingHorizontal: 26, borderRadius: 22, marginTop: 11 },
  outlineButtonText: { color: "#1976d2", fontWeight: "600", fontSize: 15 },
  result: { color: "#249e75", fontWeight: "600", marginVertical: 8 }
});
