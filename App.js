import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { createStackNavigator } from "@react-navigation/stack";
import { TouchableOpacity } from "react-native";
import Icon from "react-native-vector-icons/Feather";

import LoginScreen from "./screens/LoginScreen";
import HomeScreen from "./screens/HomeScreen";
import ViewPortfolio from "./screens/ViewPortfolio";
import DrawerContent from "./screens/DrawerContent";
import ApplicationStatus from "./screens/ApplicationStatus";
import LatinHonors from "./screens/LatinHonors";
import ApplicationforDeans from "./screens/ApplicationforDeans";
import UpdateProfile from "./screens/UpdateProfile"; // 🟨 Import this

const Stack = createStackNavigator();
const Drawer = createDrawerNavigator();

const headerWithSettings = ({ navigation }) => ({
  headerRight: () => (
    <TouchableOpacity
      onPress={() => navigation.navigate("UpdateProfile")}
      style={{ marginRight: 15 }}
    >
      <Icon name="settings" size={22} color="#0249AD" />
    </TouchableOpacity>
  ),
  headerTitle: "",
  headerStyle: {
    backgroundColor: "#fff",
    elevation: 4,
    shadowOpacity: 0.1,
  },
});

// 🟨 Drawer Navigator
const DrawerNavigator = () => (
  <Drawer.Navigator
    initialRouteName="Home"
    drawerContent={(props) => <DrawerContent {...props} />}
    screenOptions={({ navigation }) => ({
      headerShown: true,
      ...headerWithSettings({ navigation }),
    })}
  >
    <Drawer.Screen name="Home" component={HomeScreen} />
    <Drawer.Screen name="ViewPortfolio" component={ViewPortfolio} />
    <Drawer.Screen name="ApplicationforDeans" component={ApplicationforDeans} />
    <Drawer.Screen name="ApplicationStatus" component={ApplicationStatus} />
    <Drawer.Screen name="LatinHonors" component={LatinHonors} />
  </Drawer.Navigator>
);

// 🟨 Main App Component
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{ headerShown: false }}
        initialRouteName="Login"
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="DrawerNavigator" component={DrawerNavigator} />
        <Stack.Screen name="UpdateProfile" component={UpdateProfile} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
