import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Image, Alert } from 'react-native';
import { MaterialIcons, FontAwesome } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import "nativewind";
import { useAuth } from '../context/AuthContext';
import { getTourGuides, updateTourGuide } from '../apiService';

export default function ProfileScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [contact, setContact] = useState('');
  const [profilePicture, setProfilePicture] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [guide, setGuide] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchGuide = async () => {
      try {
        const guides = await getTourGuides(user.userId);
        if (guides.length > 0) {
          const g = guides[0];
          setGuide(g);
          setName(g.name);
          setEmail(g.email);
          setContact(g.contact);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    };
    if (user.userId) fetchGuide();
  }, [user.userId]);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setProfilePicture(result.assets[0].uri);
    }
  };

  const saveProfile = async () => {
    if (!guide) return;
    try {
      await updateTourGuide(guide.id, name, email, contact, guide.busy_dates, user.userId);
      setGuide({ ...guide, name, email, contact });
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully.');
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile.');
    }
  };

  return (
    <ScrollView className="flex-1 p-4 bg-gray-100">
      <View className="items-center mb-6">
        <View className="relative">
          <Image
            source={
              profilePicture
                ? { uri: profilePicture }
                : require('../assets/default-profile.jpg')
            }
            className="w-32 h-32 rounded-full"
          />
          <TouchableOpacity
            onPress={pickImage}
            className="absolute bottom-0 right-0 p-1 bg-white rounded-full"
          >
            <MaterialIcons name="camera-alt" size={24} color="gray" />
          </TouchableOpacity>
        </View>
        <TextInput
          className="mt-4 text-lg font-semibold text-center"
          value={name}
          onChangeText={setName}
          editable={isEditing}
        />
      </View>

      <View className="px-6 mb-4">
        <Text className="text-lg font-semibold">Personal Info</Text>

        <View className="flex-row items-center mt-4">
          <FontAwesome name="phone" size={20} color="gray" />
          {isEditing ? (
            <TextInput
              className="ml-2 text-base text-gray-800 border-b border-gray-300"
              value={contact}
              onChangeText={setContact}
              keyboardType="phone-pad"
            />
          ) : (
            <Text className="ml-2 text-base text-gray-800">{contact}</Text>
          )}
        </View>

        <View className="flex-row items-center mt-4">
          <MaterialIcons name="email" size={20} color="gray" />
          {isEditing ? (
            <TextInput
              className="ml-2 text-base text-gray-800 border-b border-gray-300"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
            />
          ) : (
            <Text className="ml-2 text-base text-gray-800">{email}</Text>
          )}
        </View>
      </View>

      <TouchableOpacity
        className="items-center justify-center h-12 bg-blue-500 rounded-lg"
        onPress={isEditing ? saveProfile : () => setIsEditing(true)}
      >
        <Text className="text-lg font-semibold text-white">
          {isEditing ? 'Save Profile' : 'Edit Profile'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
