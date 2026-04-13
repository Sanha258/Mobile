import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { authService } from './services/Api';

export default function SignUp({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const isFormValid = name.trim() !== '' && 
                      email.trim() !== '' && 
                      password.trim() !== '' && 
                      confirmPassword.trim() !== '' && 
                      password === confirmPassword;

  const handleRegister = async () => {
    if (!isFormValid) {
      if (password !== confirmPassword) {
        Alert.alert('Atenção', 'As senhas não coincidem.');
      } else {
        Alert.alert('Atenção', 'Preencha todos os campos corretamente.');
      }
      return;
    }

    // Validar email com regex
    const emailRegex = /^[^\s@]+@([^\s@.,]+\.)+[^\s@.,]{2,}$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Erro', 'Digite um email válido (ex: usuario@email.com)');
      return;
    }

    // Validar tamanho da senha
    if (password.length < 6) {
      Alert.alert('Erro', 'A senha deve ter pelo menos 6 caracteres');
      return;
    }

    setLoading(true);
    try {
      const response = await authService.signup({ 
        name, 
        email, 
        password, 
        confirmPassword 
      });
      
      Alert.alert('Sucesso', response.message);
      
      // Navegar para login com email preenchido
      setTimeout(() => {
        navigation.navigate('SignIn', { email });
      }, 1500);
      
    } catch (error) {
      console.error('Erro no cadastro:', error);
      const errorMessage = error.response?.data?.error || 'Erro ao realizar cadastro. Tente novamente.';
      Alert.alert('Erro', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>SIGN UP</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Nome completo"
          placeholderTextColor="#666"
          value={name}
          onChangeText={setName}
          editable={!loading}
        />
        <TextInput
          style={styles.input}
          placeholder="E-mail"
          placeholderTextColor="#666"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          editable={!loading}
        />
        <TextInput
          style={styles.input}
          placeholder="Senha (mínimo 6 caracteres)"
          placeholderTextColor="#666"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          editable={!loading}
        />
        <TextInput
          style={styles.input}
          placeholder="Confirmar Senha"
          placeholderTextColor="#666"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          editable={!loading}
        />
      </View>
      <Pressable
        style={[styles.button, (!isFormValid || loading) && styles.buttonDisabled]}
        onPress={handleRegister}
        disabled={!isFormValid || loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>REGISTRAR</Text>
        )}
      </Pressable>
      <Pressable style={styles.backLink} onPress={() => navigation.navigate('SignIn')} disabled={loading}>
        <Text style={styles.backLinkText}>Voltar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0057D9',
    marginBottom: 30,
  },
  inputContainer: {
    width: '100%',
    gap: 15,
    marginBottom: 30,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f5f5f5',
  },
  button: {
    backgroundColor: '#1976D2',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#a0a0a0',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  backLink: {
    marginTop: 20,
  },
  backLinkText: {
    fontSize: 14,
    color: '#0057D9',
    textDecorationLine: 'underline',
  },
});