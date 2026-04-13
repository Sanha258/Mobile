import React, { useState } from 'react';
import { View, Text, Image, StyleSheet, Pressable, Alert, Modal, TextInput } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Clipboard from 'expo-clipboard';
import { authService, passwordService } from './services/Api';

function makePassword(length = 12) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+';
  let pw = '';
  for (let i = 0; i < length; i++) {
    pw += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pw;
}

export default function Home({ navigation }) {
  const [password, setPassword] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [appName, setAppName] = useState('');
  const [saving, setSaving] = useState(false);

  const handleGenerate = () => {
    const pw = makePassword();
    setPassword(pw);
  };

  const handleCopy = () => {
    if (password) {
      Clipboard.setStringAsync(password);
      Alert.alert('Copiado', 'Senha copiada para a área de transferência');
    }
  };

  const handleSave = () => {
    if (password) {
      setModalVisible(true);
      setAppName('');
    } else {
      Alert.alert('Atenção', 'Gere uma senha primeiro');
    }
  };

  const handleCreate = async () => {
    if (appName.trim() === '') {
      Alert.alert('Atenção', 'Informe o nome do aplicativo');
      return;
    }

    setSaving(true);
    try {
      await passwordService.savePassword(appName.trim(), password);
      Alert.alert('Salvo', 'Senha salva com sucesso!');
      setModalVisible(false);
      // Opcional: limpar a senha após salvar (descomente se quiser)
      // setPassword('');
    } catch (error) {
      console.error('Erro ao salvar senha:', error);
      const errorMessage = error.response?.data?.error || 'Erro ao salvar senha. Tente novamente.';
      Alert.alert('Erro', errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Sair',
      'Tem certeza que deseja sair?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            await authService.logout();
            navigation.replace('SignIn');
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Pressable style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Sair</Text>
      </Pressable>

      <Text style={styles.title}>GERADOR DE SENHA</Text>
      <Image style={styles.image} source={require('./pass.png')} />

      <View style={styles.codeArea}>
        <Text selectable style={styles.codeText}>{password || '--------'}</Text>
      </View>

      <View style={styles.buttonGroup}>
        <Pressable style={[styles.button, styles.generateButton]} onPress={handleGenerate}>
          <Text style={styles.buttonText}>GERAR</Text>
        </Pressable>

        <Pressable style={[styles.button, styles.copyButton]} onPress={handleCopy}>
          <Text style={styles.buttonText}>COPIAR</Text>
        </Pressable>

        <Pressable style={[styles.button, styles.saveButton]} onPress={handleSave}>
          <Text style={styles.buttonText}>SALVAR</Text>
        </Pressable>
      </View>

      <Pressable onPress={() => navigation.navigate('History')}>
        <Text style={styles.linkText}>Ver Senhas</Text>
      </Pressable>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Salvar Senha</Text>
            <TextInput
              style={[styles.input, styles.disabledInput]}
              value={password}
              editable={false}
              placeholder="Senha gerada"
            />
            <TextInput
              style={styles.input}
              placeholder="Nome do aplicativo (ex: Facebook)"
              value={appName}
              onChangeText={setAppName}
              autoCapitalize="words"
            />
            <View style={styles.modalButtons}>
              <Pressable style={styles.modalButtonCancel} onPress={() => setModalVisible(false)}>
                <Text style={styles.modalButtonText}>Cancelar</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButtonCreate, (appName.trim() === '' || saving) && styles.buttonDisabled]}
                onPress={handleCreate}
                disabled={appName.trim() === '' || saving}
              >
                <Text style={styles.modalButtonText}>{saving ? 'Salvando...' : 'Salvar'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  logoutButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: '#f44336',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    zIndex: 1,
  },
  logoutText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  title: {
    color: '#0057D9',
    fontSize: 28,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: 20,
  },
  image: {
    width: 180,
    height: 180,
    marginBottom: 20,
    resizeMode: 'contain',
  },
  codeArea: {
    width: '100%',
    minHeight: 60,
    backgroundColor: '#4DB5FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    padding: 10,
    borderRadius: 6,
  },
  codeText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'monospace',
  },
  buttonGroup: {
    width: '100%',
    gap: 10,
    marginBottom: 10,
  },
  button: {
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 6,
  },
  generateButton: {
    backgroundColor: '#1976D2',
  },
  copyButton: {
    backgroundColor: '#1976D2',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  linkText: {
    color: '#555',
    fontSize: 14,
    marginTop: 10,
    textDecorationLine: 'underline',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContainer: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#0057D9',
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: '#f0f0f0',
  },
  disabledInput: {
    backgroundColor: '#e0e0e0',
    color: '#333',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10,
  },
  modalButtonCancel: {
    backgroundColor: '#f44336',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  modalButtonCreate: {
    backgroundColor: '#4CAF50',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    flex: 1,
    marginLeft: 10,
    alignItems: 'center',
  },
  modalButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    backgroundColor: '#a0a0a0',
    opacity: 0.7,
  },
});