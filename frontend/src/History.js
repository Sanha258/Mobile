import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, FlatList, Alert } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { passwordService } from './services/Api';

export default function History({ navigation }) {
  const [items, setItems] = useState([]);
  const [visibleStates, setVisibleStates] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await passwordService.getPasswords();
      setItems(data);
      setVisibleStates(new Array(data.length).fill(false));
    } catch (error) {
      console.error('Erro ao carregar senhas:', error);
      Alert.alert('Erro', 'Não foi possível carregar as senhas salvas.');
    } finally {
      setLoading(false);
    }
  };

  const deleteItem = async (id, index) => {
    Alert.alert(
      'Confirmar exclusão',
      'Tem certeza que deseja excluir esta senha?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await passwordService.deletePassword(id);
              const newItems = [...items];
              newItems.splice(index, 1);
              setItems(newItems);
              setVisibleStates(new Array(newItems.length).fill(false));
            } catch (error) {
              console.error('Erro ao excluir:', error);
              Alert.alert('Erro', 'Não foi possível excluir a senha.');
            }
          }
        }
      ]
    );
  };

  const toggleVisibility = (index) => {
    const newStates = [...visibleStates];
    newStates[index] = !newStates[index];
    setVisibleStates(newStates);
  };

  const copyPassword = (password) => {
    Clipboard.setStringAsync(password);
    Alert.alert('Copiado', 'Senha copiada para a área de transferência');
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadHistory);
    return unsubscribe;
  }, [navigation]);

  const renderItem = ({ item, index }) => {
    if (!item) return null;
    const appName = item.app_name || 'Aplicativo';
    const password = item.password;
    const isVisible = visibleStates[index];

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.appName}>{appName}</Text>
          <View style={styles.icons}>
            <Pressable onPress={() => toggleVisibility(index)}>
              <Text style={styles.emoji}>👁️</Text>
            </Pressable>
            <Pressable onPress={() => copyPassword(password)}>
              <Text style={styles.emoji}>📋</Text>
            </Pressable>
            <Pressable onPress={() => deleteItem(item.id, index)}>
              <Text style={styles.emoji}>🗑️</Text>
            </Pressable>
          </View>
        </View>
        <Text style={styles.password}>
          {isVisible ? password : '•'.repeat(password.length)}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>HISTÓRICO DE SENHAS</Text>

      {loading ? (
        <Text style={styles.emptyText}>Carregando...</Text>
      ) : items.length === 0 ? (
        <Text style={styles.emptyText}>Nenhuma senha salva ainda</Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}

      <Pressable style={styles.backButton} onPress={() => navigation.navigate('Home')}>
        <Text style={styles.backText}>VOLTAR</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f9f9f9',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0057D9',
    textAlign: 'center',
    marginBottom: 20,
  },
  list: {
    width: '100%',
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  appName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  icons: {
    flexDirection: 'row',
    gap: 12,
  },
  emoji: {
    fontSize: 20,
  },
  password: {
    fontSize: 16,
    fontFamily: 'monospace',
    color: '#555',
    marginTop: 4,
  },
  backButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 20,
    marginTop: 20,
    alignSelf: 'center',
  },
  backText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 40,
    textAlign: 'center',
  },
});