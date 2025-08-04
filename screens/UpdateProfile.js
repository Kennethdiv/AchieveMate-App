import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
  Image,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import styles from "../styles";
import { BASE_URL } from "../config/api";

export default function UpdateProfile() {
  const [form, setForm] = useState({
    firstname: "",
    middlename: "",
    lastname: "",
    contact: "",
    email: "",
  });

  const [profilePic, setProfilePic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const id = await AsyncStorage.getItem("userId");
      if (!id) return;

      setUserId(id);
      const response = await fetch(`${BASE_URL}/user/${id}`);
      const data = await response.json();

      if (response.ok) {
        setForm({
          firstname: data.firstname,
          middlename: data.middlename,
          lastname: data.lastname,
          contact: data.contact,
          email: data.email,
        });

        if (data.profilepic) {
          setProfilePic(`data:image/jpeg;base64,${data.profilepic}`);
        }
      } else {
        Alert.alert("Error", "Failed to load profile.");
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "An error occurred while loading profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key, value) => {
    setForm({ ...form, [key]: value });
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const response = await fetch(`${BASE_URL}/update-profile/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (response.ok) {
        Alert.alert("Success", "Profile updated successfully!");
      } else {
        Alert.alert("Error", result.message || "Update failed.");
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission denied", "Access to gallery is required!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      base64: false,
    });

    if (!result.canceled) {
      const image = result.assets[0];
      setProfilePic(image.uri);
      await uploadProfilePic(image);
    }
  };

  const uploadProfilePic = async (image) => {
    const formData = new FormData();
    formData.append("profilepic", {
      uri: image.uri,
      name: "profile.jpg",
      type: "image/jpeg",
    });

    try {
      const response = await fetch(`${BASE_URL}/update-profile-pic/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "multipart/form-data",
        },
        body: formData,
      });

      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("Invalid response format from server.");
      }

      if (response.ok) {
        Alert.alert("Success", "Profile picture updated!");
      } else {
        Alert.alert("Error", result.message || "Upload failed.");
      }
    } catch (error) {
      console.error("Upload error:", error);
      Alert.alert("Error", "An error occurred while uploading the picture.");
    }
  };

  if (loading) {
    return (
      <View style={styles.staticContainer}>
        <ActivityIndicator size="large" color="#0249AD" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f4f4f4" }}>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: "center",
          paddingVertical: 40,
        }}
      >
        <View style={styles.card}>
          <Text style={styles.welcomeText}>📝 Update Profile</Text>
          <Text style={styles.infoText}>
            Edit your personal information below.
          </Text>

          {/* Profile Picture */}
          <TouchableOpacity
            onPress={pickImage}
            style={{ alignItems: "center", marginBottom: 16 }}
          >
            {profilePic ? (
              <Image
                source={{ uri: profilePic }}
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 50,
                  marginBottom: 8,
                }}
              />
            ) : (
              <View
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 50,
                  backgroundColor: "#ccc",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 8,
                }}
              >
                <Text>No Image</Text>
              </View>
            )}
            <Text style={{ color: "#0249AD" }}>
              Tap to change profile picture
            </Text>
          </TouchableOpacity>

          {/* Input Fields */}
          {["firstname", "middlename", "lastname", "contact", "email"].map(
            (field) => (
              <View key={field} style={{ width: "100%", marginBottom: 12 }}>
                <Text style={styles.uploadLabel}>
                  {field.charAt(0).toUpperCase() + field.slice(1)}
                </Text>
                <TextInput
                  style={[styles.input, styles.blueField]}
                  placeholder={`Enter your ${field}`}
                  value={form[field]}
                  onChangeText={(text) => handleChange(field, text)}
                />
              </View>
            )
          )}

          <TouchableOpacity
            style={[styles.blueButton, { marginTop: 20 }]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            <Text style={styles.buttonText}>
              {submitting ? "Updating..." : "Save Changes"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
