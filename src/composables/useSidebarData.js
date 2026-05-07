import { ref, onMounted, onUnmounted } from 'vue';
import { ElectronStore } from '@/services/ElectronStore';

export function useSidebarData() {
  const userEmail = ref('user@example.com'); // Default email

  const loadEmail = () => {
    const savedProfile = ElectronStore.get('userProfile');
    if (savedProfile && savedProfile.email) {
      userEmail.value = savedProfile.email;
    } else {
      // Fallback if no profile or email in profile
      const legacyEmail = ElectronStore.get('userEmail'); // Check for a direct userEmail key
      if (legacyEmail) {
        userEmail.value = legacyEmail;
      } else {
         userEmail.value = 'user@example.com'; // Default if nothing found
      }
    }
  };

  const handleStorageChange = (event) => {
    if (event.key === 'userProfile') {
      loadEmail(); // Reload email if userProfile changes
    }
    // Also listen for direct 'userEmail' changes if we decide to set it directly elsewhere
    if (event.key === 'userEmail') {
        loadEmail();
    }
  };

  onMounted(() => {
    loadEmail();
    window.addEventListener('storage', handleStorageChange);
  });

  onUnmounted(() => {
    window.removeEventListener('storage', handleStorageChange);
  });

  return {
    userEmail,
  };
} 