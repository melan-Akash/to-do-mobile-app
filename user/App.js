import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Dimensions,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import todoApi from './src/api/todoApi';

const { width } = Dimensions.get('window');

// --- COMPONENTS ---

const Card = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

const PriorityBadge = ({ priority }) => {
  const colors = {
    high: '#FF5252',
    medium: '#FFB300',
    low: '#4CAF50',
  };
  return (
    <View style={[styles.badge, { backgroundColor: colors[priority] + '20' }]}>
      <Text style={[styles.badgeText, { color: colors[priority] }]}>
        {priority.toUpperCase()}
      </Text>
    </View>
  );
};

// --- MAIN APP ---

export default function App() {
  const [user, setUser] = useState(null);
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  // Todo States
  const [todos, setTodos] = useState([]);
  const [newTodoTitle, setNewTodoTitle] = useState('');
  
  // App Init
  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      if (userData) {
        setUser(JSON.parse(userData));
        fetchTodos();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchTodos = async () => {
    try {
      const data = await todoApi.getTodos();
      setTodos(data);
    } catch (err) {
      console.error(err);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchTodos();
    setRefreshing(false);
  };

  // Auth Handlers
  const handleAuth = async () => {
    if (!email || !password || (!isLogin && !name)) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    
    setLoading(true);
    try {
      let data;
      if (isLogin) {
        data = await todoApi.login(email, password);
      } else {
        data = await todoApi.register(name, email, password);
      }
      setUser(data.user);
      fetchTodos();
    } catch (err) {
      Alert.alert('Auth Failed', err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await todoApi.logout();
    setUser(null);
    setTodos([]);
  };

  // Todo Handlers
  const handleAddTodo = async () => {
    if (!newTodoTitle.trim()) return;
    try {
      const newTodo = await todoApi.createTodo({ 
        title: newTodoTitle, 
        priority: 'medium' 
      });
      setTodos([newTodo, ...todos]);
      setNewTodoTitle('');
    } catch (err) {
      Alert.alert('Error', 'Failed to add task');
    }
  };

  const handleToggleTodo = async (id, completed) => {
    try {
      const updatedTodo = await todoApi.updateTodo(id, { completed: !completed });
      setTodos(todos.map(t => t._id === id ? updatedTodo : t));
    } catch (err) {
      Alert.alert('Error', 'Failed to update task');
    }
  };

  const handleDeleteTodo = (id) => {
    Alert.alert('Delete Task', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Delete', 
        style: 'destructive',
        onPress: async () => {
          try {
            await todoApi.deleteTodo(id);
            setTodos(todos.filter(t => t._id !== id));
          } catch (err) {
            Alert.alert('Error', 'Failed to delete task');
          }
        }
      }
    ]);
  };

  // --- RENDERERS ---

  if (loading && !refreshing) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  if (!user) {
    return (
      <LinearGradient colors={['#EEF2FF', '#E0E7FF']} style={styles.authContainer}>
        <StatusBar barStyle="dark-content" />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.authCard}>
            <View style={styles.authHeader}>
              <View style={styles.iconCircle}>
                <Ionicons name="rocket-sharp" size={32} color="#6366F1" />
              </View>
              <Text style={styles.authTitle}>{isLogin ? 'Welcome Back' : 'Create Account'}</Text>
              <Text style={styles.authSubtitle}>
                {isLogin ? 'Login to manage your tasks' : 'Join us to stay productive'}
              </Text>
            </View>

            {!isLogin && (
              <View style={styles.inputWrapper}>
                <Ionicons name="person-outline" size={20} color="#94A3B8" />
                <TextInput
                  style={styles.authInput}
                  placeholder="Full Name"
                  value={name}
                  onChangeText={setName}
                />
              </View>
            )}

            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={20} color="#94A3B8" />
              <TextInput
                style={styles.authInput}
                placeholder="Email Address"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color="#94A3B8" />
              <TextInput
                style={styles.authInput}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            <TouchableOpacity style={styles.primaryButton} onPress={handleAuth}>
              <Text style={styles.primaryButtonText}>{isLogin ? 'Login' : 'Sign Up'}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryButton} onPress={() => setIsLogin(!isLogin)}>
              <Text style={styles.secondaryButtonText}>
                {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Login"}
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </LinearGradient>
    );
  }

  const completedCount = todos.filter(t => t.completed).length;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.dashboardHeader}>
        <View>
          <Text style={styles.welcomeText}>Hello, {user.name.split(' ')[0]} 👋</Text>
          <Text style={styles.dateText}>How's your day going?</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color="#64748B" />
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <LinearGradient colors={['#6366F1', '#818CF8']} style={styles.statCard}>
          <Text style={styles.statNumber}>{todos.length}</Text>
          <Text style={styles.statLabel}>Total Tasks</Text>
        </LinearGradient>
        <LinearGradient colors={['#10B981', '#34D399']} style={styles.statCard}>
          <Text style={styles.statNumber}>{completedCount}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </LinearGradient>
      </View>

      <View style={styles.mainContent}>
        <View style={styles.addSection}>
          <TextInput
            style={styles.mainInput}
            placeholder="What needs to be done?"
            value={newTodoTitle}
            onChangeText={setNewTodoTitle}
          />
          <TouchableOpacity style={styles.mainAddBtn} onPress={handleAddTodo}>
            <Ionicons name="add" size={28} color="#FFF" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={todos}
          keyExtractor={item => item._id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={styles.listContainer}
          renderItem={({ item }) => (
            <Card style={styles.todoCard}>
              <TouchableOpacity 
                style={styles.todoMain} 
                onPress={() => handleToggleTodo(item._id, item.completed)}
              >
                <Ionicons 
                  name={item.completed ? 'checkmark-circle' : 'ellipse-outline'} 
                  size={26} 
                  color={item.completed ? '#10B981' : '#CBD5E1'} 
                />
                <View style={styles.todoTextContent}>
                  <Text style={[styles.todoTitle, item.completed && styles.todoDone]}>
                    {item.title}
                  </Text>
                  <PriorityBadge priority={item.priority} />
                </View>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDeleteTodo(item._id)}>
                <Ionicons name="trash-outline" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </Card>
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="sparkles-outline" size={64} color="#E2E8F0" />
              <Text style={styles.emptyTitle}>All Clear!</Text>
              <Text style={styles.emptyDesc}>Enjoy your day or add a new task above.</Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Auth Styles
  authContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  authCard: {
    width: width - 40,
    backgroundColor: '#FFF',
    borderRadius: 30,
    padding: 30,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  authHeader: {
    alignItems: 'center',
    marginBottom: 30,
  },
  iconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  authTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1E293B',
  },
  authSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 5,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 15,
    paddingHorizontal: 15,
    marginBottom: 15,
    height: 55,
  },
  authInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#1E293B',
  },
  primaryButton: {
    backgroundColor: '#6366F1',
    height: 55,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  secondaryButton: {
    marginTop: 20,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#64748B',
    fontSize: 14,
    fontWeight: '600',
  },
  // Dashboard Styles
  dashboardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingTop: 20,
    paddingBottom: 15,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1E293B',
  },
  dateText: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 2,
  },
  logoutBtn: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 25,
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  statCard: {
    width: (width - 65) / 2,
    padding: 20,
    borderRadius: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFF',
  },
  statLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
    marginTop: 2,
  },
  mainContent: {
    flex: 1,
    backgroundColor: '#FFF',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingHorizontal: 25,
    paddingTop: 30,
  },
  addSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },
  mainInput: {
    flex: 1,
    height: 55,
    backgroundColor: '#F1F5F9',
    borderRadius: 18,
    paddingHorizontal: 20,
    fontSize: 16,
    color: '#1E293B',
  },
  mainAddBtn: {
    width: 55,
    height: 55,
    backgroundColor: '#6366F1',
    borderRadius: 18,
    marginLeft: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  listContainer: {
    paddingBottom: 40,
  },
  todoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    marginBottom: 15,
    borderRadius: 20,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  todoMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  todoTextContent: {
    marginLeft: 15,
  },
  todoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#334155',
  },
  todoDone: {
    textDecorationLine: 'line-through',
    color: '#94A3B8',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#475569',
    marginTop: 15,
  },
  emptyDesc: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 5,
    textAlign: 'center',
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  }
});
