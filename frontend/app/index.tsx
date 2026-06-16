import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    // Check authentication and role on mount
    const checkAuth = () => {
      if (Platform.OS === 'web') {
        const token = localStorage.getItem('userToken');
        const role = localStorage.getItem('userRole');

        if (token && role) {
          if (role === 'admin') {
            router.replace('/admin-panel');
          } else if (role === 'worker') {
            router.replace('/worker-profile');
          } else {
            router.replace('/customer-profile');
          }
          return;
        }
      }
      // If not web or not authenticated, go to login
      router.replace('/login');
    };

    // Slight delay to ensure router is ready
    const timer = setTimeout(checkAuth, 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#B85C38" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
  },
});
