import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  function validateEmail(email) {
    return email.includes('@') && email.indexOf('@') > 0 && email.indexOf('@') < email.length - 1;
  }

  const handleLogin = () => {
    if (!validateEmail(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    navigation.navigate('SplitBill');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>🔐 Smart Bill Splitter</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your registered email"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        placeholderTextColor="#aaa"
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.outlineButton} onPress={() => navigation.navigate('Register')}>
        <Text style={styles.outlineButtonText}>New user? Register here</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: "#f7fafc", padding: 24 },
  header: { fontSize: 26, fontWeight: '700', color: '#1976d2', marginBottom: 24 },
  input: { borderColor: '#90caf9', borderWidth: 2, borderRadius: 16, width: "90%", height: 45, paddingHorizontal: 14, fontSize: 17, backgroundColor: '#fff', marginBottom: 12 },
  button: { backgroundColor: '#1976d2', paddingVertical: 13, paddingHorizontal: 64, borderRadius: 22, elevation: 3, marginVertical: 10 },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 17, letterSpacing: 1 },
  outlineButton: { borderWidth: 2, borderColor: "#1976d2", paddingVertical: 11, paddingHorizontal: 38, borderRadius: 22, marginTop: 14 },
  outlineButtonText: { color: "#1976d2", fontWeight: "600", fontSize: 15 },
  error: { color: "#d32f2f", fontWeight: "600", marginBottom: 8 }
});
