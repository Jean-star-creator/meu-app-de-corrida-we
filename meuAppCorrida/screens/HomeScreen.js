// meuAppCorrida/screens/HomeScreen.js
import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet, ActivityIndicator, TextInput, Alert } from 'react-native';
import { auth, db } from '../config/firebase';
import { signOut } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { generateDailyWorkout, calculatePaces } from '../services/workoutGenerator'; // Criaremos este arquivo

const HomeScreen = () => {
  const [marathonGoalTime, setMarathonGoalTime] = useState(''); // Em minutos
  const [currentMarathonTime, setCurrentMarathonTime] = useState(''); // Em minutos
  const [userDataLoading, setUserDataLoading] = useState(true);
  const [savingUserData, setSavingUserData] = useState(false);
  const [workout, setWorkout] = useState(null);

  const currentUser = auth.currentUser;
  const userRef = currentUser ? doc(db, 'users', currentUser.uid) : null;

  useEffect(() => {
    const loadUserData = async () => {
      if (userRef) {
        const docSnap = await getDoc(userRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setMarathonGoalTime(data.marathonGoalTime ? String(data.marathonGoalTime) : '');
          setCurrentMarathonTime(data.currentMarathonTime ? String(data.currentMarathonTime) : '');
          const todayWorkout = generateDailyWorkout(data, new Date());
          setWorkout(todayWorkout);
        } else {
          Alert.alert("Bem-vindo!", "Por favor, configure seus objetivos de maratona.");
        }
        setUserDataLoading(false);
      }
    };

    if (currentUser) {
      loadUserData();
    } else {
      setUserDataLoading(false); // No user, no data to load
    }
  }, [currentUser, userRef]);

  const handleSaveProfile = async () => {
    if (userRef) {
      setSavingUserData(true);
      try {
        const goal = parseInt(marathonGoalTime, 10);
        const current = parseInt(currentMarathonTime, 10);

        if (isNaN(goal) || isNaN(current) || goal <= 0 || current <= 0) {
          Alert.alert("Erro", "Por favor, insira tempos válidos em minutos.");
          setSavingUserData(false);
          return;
        }

        const userDataToSave = {
          marathonGoalTime: goal,
          currentMarathonTime: current,
          weeklyTrainingDays: ["TUE", "THU", "SAT"], // Exemplo, pode ser configurável
          strengthTrainingDays: ["MON", "WED", "FRI"], // Exemplo, pode ser configurável
          lastCalculatedWeek: 1 // Começa na semana 1 do plano
        };

        await setDoc(userRef, userDataToSave, { merge: true });
        Alert.alert("Sucesso", "Perfil salvo e plano inicial gerado!");

        // Gerar e exibir o treino do dia imediatamente após salvar
        const todayWorkout = generateDailyWorkout(userDataToSave, new Date());
        setWorkout(todayWorkout);

      } catch (error) {
        Alert.alert("Erro ao salvar", error.message);
      } finally {
        setSavingUserData(false);
      }
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      Alert.alert("Erro ao sair", error.message);
    }
  };

  if (userDataLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Carregando dados do usuário...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Bem-vindo, {currentUser?.email}!</Text>

      <View style={styles.profileSection}>
        <Text style={styles.sectionTitle}>Meu Perfil de Corrida</Text>
        <TextInput
          style={styles.input}
          placeholder="Tempo Alvo Maratona (minutos)"
          keyboardType="numeric"
          value={marathonGoalTime}
          onChangeText={setMarathonGoalTime}
        />
        <TextInput
          style={styles.input}
          placeholder="Tempo Maratona Anterior (minutos)"
          keyboardType="numeric"
          value={currentMarathonTime}
          onChangeText={setCurrentMarathonTime}
        />
        {savingUserData ? (
          <ActivityIndicator size="small" color="#0000ff" />
        ) : (
          <Button title="Salvar Perfil e Gerar Plano" onPress={handleSaveProfile} />
        )}
      </View>

      {workout && marathonGoalTime && (
        <View style={styles.workoutSection}>
          <Text style={styles.sectionTitle}>Treino do Dia</Text>
          <Text style={styles.workoutType}>{workout.type}</Text>
          <Text>{workout.description}</Text>
          {workout.targetPaceKm && <Text>Pace Alvo: {workout.targetPaceKm}/km</Text>}
          <Button title="Marcar como Completo" onPress={() => Alert.alert("Treino Registrado!", "Funcionalidade de registro mais detalhada em breve.")} />
        </View>
      )}

      <Button title="Sair" onPress={handleSignOut} color="red" style={styles.logoutButton} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#e0f7fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#00796b',
  },
  profileSection: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  workoutSection: {
    backgroundColor: '#e0f2f7',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
    borderColor: '#00bcd4',
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#004d40',
  },
  input: {
    width: '100%',
    padding: 10,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#00bcd4',
    borderRadius: 5,
    backgroundColor: '#f9f9f9',
  },
  workoutType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00796b',
    marginBottom: 5,
  },
  logoutButton: {
    marginTop: 20,
  },
});

export default HomeScreen;