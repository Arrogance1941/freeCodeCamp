import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import "nativewind";
import { useNavigation } from '@react-navigation/native';
import { Calendar } from 'react-native-calendars';
import { useAuth } from '../context/AuthContext';
import { getTourGuides, updateTourGuide } from '../apiService';

export default function HomeScreen() {
  const [selectedDates, setSelectedDates] = useState({});
  const [guide, setGuide] = useState(null);
  const navigation = useNavigation();
  const { user } = useAuth();

  useEffect(() => {
    const fetchGuide = async () => {
      try {
        const guides = await getTourGuides(user.userId);
        if (guides.length > 0) {
          const g = guides[0];
          setGuide(g);
          const marked = {};
          g.busy_dates.forEach(date => {
            marked[date] = { selected: true, marked: true };
          });
          setSelectedDates(marked);
        }
      } catch (error) {
        console.error('Error fetching guide:', error);
      }
    };
    if (user.userId) fetchGuide();
  }, [user.userId]);

  const onDayPress = (day) => {
    const newDates = { ...selectedDates };
    if (newDates[day.dateString]) {
      delete newDates[day.dateString];
    } else {
      newDates[day.dateString] = { selected: true, marked: true };
    }
    setSelectedDates(newDates);
  };

  const handleUpdate = async () => {
    if (!guide) return;
    try {
      const busyDatesArray = Object.keys(selectedDates);
      await updateTourGuide(guide.id, guide.name, guide.email, guide.contact, busyDatesArray, user.userId);
      Alert.alert('Success', 'Availability updated successfully.');
    } catch (error) {
      Alert.alert('Error', 'Failed to update availability.');
    }
  };

  return (
    <View className="flex-1 p-4 bg-gray-100">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-2xl font-bold">Welcome, {user.username}</Text>
        <TouchableOpacity
          className="items-center justify-center w-10 h-10 bg-blue-500 rounded-full"
          onPress={() => navigation.navigate("Profile")}
        >
          <Text className="text-xl font-bold text-white">
            {user.username ? user.username.charAt(0).toUpperCase() : '?'}
          </Text>
        </TouchableOpacity>
      </View>

      <Calendar
        onDayPress={onDayPress}
        markedDates={selectedDates}
        markingType={"simple"}
        theme={{
          selectedDayBackgroundColor: "#00adf5",
          todayTextColor: "#00adf5",
          dayTextColor: "#2d4150",
          arrowColor: "orange",
        }}
      />

      <TouchableOpacity
        className="px-4 py-2 mt-4 bg-blue-500 rounded-lg"
        onPress={handleUpdate}
      >
        <Text className="text-lg text-center text-white">Update</Text>
      </TouchableOpacity>
    </View>
  );
}
