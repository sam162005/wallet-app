import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState, useCallback } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useUser } from "@clerk/clerk-expo";
import { useFocusEffect } from "@react-navigation/native";

import {
  fetchGroupById,
  updateGroupName,
  addMemberToGroup,
} from "@/services/group.api";
import { fetchUser } from "@/services/user.api";
import apiClient from "@/services/apiClient";
import { COLORS } from "@/constants/colors";
import { styles } from "@/assets/styles/groupDetail.styles";

export default function GroupDetailScreen() {
  const params = useLocalSearchParams();
  const groupId = Array.isArray(params.groupId)
    ? params.groupId[0]
    : params.groupId;

  const router = useRouter();
  const { user } = useUser();

  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [renameVisible, setRenameVisible] = useState(false);
  const [addVisible, setAddVisible] = useState(false);

  const [newName, setNewName] = useState("");
  const [email, setEmail] = useState("");
  const [guestName, setGuestName] = useState("");

  const isAdmin = group?.createdBy === user?.id;

  useEffect(() => {
    loadGroup();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadGroup();
    }, [groupId])
  );

  /* ---------------- LOAD GROUP ---------------- */
  const loadGroup = async () => {
    try {
      setLoading(true);

      const data = await fetchGroupById(groupId);
      setGroup(data);

      // Resolve registered members to readable names
      const resolvedMembers = await Promise.all(
        data.members.map(async (id) => {
          const u = await fetchUser(id);
          return {
            id,
            type: "user",
            name: u.email.split("@")[0],
          };
        })
      );

      setMembers(resolvedMembers);
    } catch (err) {
      console.error("Load group failed", err);
      Alert.alert("Error", "Failed to load group");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- RENAME GROUP ---------------- */
  const renameGroup = async () => {
    if (!newName.trim()) return;

    try {
      await updateGroupName(groupId, newName);
      setRenameVisible(false);
      setNewName("");
      loadGroup();
    } catch {
      Alert.alert("Error", "Rename failed");
    }
  };

  /* ---------------- ADD REGISTERED MEMBER ---------------- */
  const addRegisteredMember = async () => {
    if (!email.trim()) return;

    try {
      const res = await apiClient.get(
        `/users/email/${email.toLowerCase()}`
      );

      await addMemberToGroup(groupId, {
        clerkUserId: res.data.clerkUserId,
      });

      setEmail("");
      setAddVisible(false);
      loadGroup();
    } catch {
      Alert.alert("User not registered");
    }
  };

  /* ---------------- ADD GUEST MEMBER ---------------- */
  const addGuestMember = async () => {
    if (!guestName.trim()) return;

    try {
      await addMemberToGroup(groupId, { guestName });
      setGuestName("");
      setAddVisible(false);
      loadGroup();
    } catch {
      Alert.alert("Failed to add guest");
    }
  };

  /* ---------------- UI HELPERS ---------------- */
  const initials = (name) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading group...</Text>
      </View>
    );
  }

  const totalMembers = members.length + (group.guests?.length || 0);

  return (
    <View style={styles.container}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ================= GROUP HEADER CARD ================= */}
        <View style={styles.headerCard}>
          <View style={styles.headerTop}>
            <View style={styles.groupIconContainer}>
              <Ionicons name="people" size={32} color={COLORS.primary} />
            </View>
            
            <View style={styles.headerInfo}>
              <Text style={styles.groupName}>{group.name}</Text>
              <View style={styles.memberCountContainer}>
                <Ionicons name="person" size={14} color={COLORS.textLight} />
                <Text style={styles.memberCount}>
                  {totalMembers} {totalMembers === 1 ? 'member' : 'members'}
                </Text>
              </View>
            </View>

            {isAdmin && (
              <TouchableOpacity 
                onPress={() => {
                  setNewName(group.name);
                  setRenameVisible(true);
                }}
                style={styles.editButton}
              >
                <Ionicons name="pencil" size={20} color={COLORS.primary} />
              </TouchableOpacity>
            )}
          </View>

          {isAdmin && (
            <View style={styles.adminBadge}>
              <Ionicons name="shield-checkmark" size={14} color="#2E7D32" />
              <Text style={styles.adminBadgeText}>You're the admin</Text>
            </View>
          )}
        </View>

        {/* ================= MEMBERS SECTION ================= */}
        <View style={styles.membersSection}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleContainer}>
              <Ionicons name="people-outline" size={20} color={COLORS.primary} />
              <Text style={styles.sectionTitle}>Members</Text>
            </View>
            <View style={styles.membersBadge}>
              <Text style={styles.membersBadgeText}>{totalMembers}</Text>
            </View>
          </View>

          <View style={styles.membersContainer}>
            {/* REGISTERED MEMBERS */}
            {members.map((m, index) => (
              <View 
                key={m.id} 
                style={[
                  styles.memberCard,
                  index === members.length - 1 && !group.guests?.length && styles.lastMemberCard
                ]}
              >
                <View style={styles.memberLeft}>
                  <View style={styles.avatarContainer}>
                    <Text style={styles.avatarText}>{initials(m.name)}</Text>
                  </View>

                  <View style={styles.memberInfo}>
                    <Text style={styles.memberName}>{m.name}</Text>
                    <View style={styles.registeredBadge}>
                      <View style={styles.registeredDot} />
                      <Text style={styles.registeredText}>Registered</Text>
                    </View>
                  </View>
                </View>

                {m.id === group.createdBy && (
                  <View style={styles.adminTag}>
                    <Ionicons name="star" size={14} color="#FFB300" />
                    <Text style={styles.adminTagText}>Admin</Text>
                  </View>
                )}
              </View>
            ))}

            {/* GUEST MEMBERS */}
            {group.guests?.map((g, index) => (
              <View 
                key={g.guestId} 
                style={[
                  styles.memberCard,
                  index === group.guests.length - 1 && styles.lastMemberCard
                ]}
              >
                <View style={styles.memberLeft}>
                  <View style={styles.guestAvatarContainer}>
                    <Text style={styles.guestAvatarText}>{initials(g.name)}</Text>
                  </View>

                  <View style={styles.memberInfo}>
                    <Text style={styles.memberName}>{g.name}</Text>
                    <View style={styles.guestBadge}>
                      <Ionicons name="person-outline" size={12} color="#757575" />
                      <Text style={styles.guestText}>Guest</Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* ================= ACTIONS SECTION ================= */}
        <View style={styles.actionsSection}>
          <Text style={styles.actionsSectionTitle}>Quick Actions</Text>

          <TouchableOpacity
            onPress={() => router.push(`/groups/${groupId}/add-expense`)}
            style={styles.actionButton}
          >
            <View style={styles.actionIconContainer}>
              <Ionicons name="add-circle" size={24} color={COLORS.primary} />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Add Expense</Text>
              <Text style={styles.actionSubtitle}>Record a new group expense</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push(`/groups/${groupId}/settle`)}
            style={styles.actionButton}
          >
            <View style={styles.actionIconContainer}>
              <Ionicons name="cash" size={24} color={COLORS.primary} />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Settle Up</Text>
              <Text style={styles.actionSubtitle}>Balance group expenses</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push(`/groups/${groupId}/history`)}
            style={styles.actionButton}
          >
            <View style={styles.actionIconContainer}>
              <Ionicons name="time" size={24} color={COLORS.primary} />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>View History</Text>
              <Text style={styles.actionSubtitle}>See all transactions</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
          </TouchableOpacity>

          {isAdmin && (
            <TouchableOpacity
              onPress={() => setAddVisible(true)}
              style={[styles.actionButton, styles.primaryActionButton]}
            >
              <View style={styles.primaryActionIconContainer}>
                <Ionicons name="person-add" size={24} color="#fff" />
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.primaryActionTitle}>Add Members</Text>
                <Text style={styles.primaryActionSubtitle}>Invite people to group</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#fff" />
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {/* ================= RENAME GROUP MODAL (CENTERED) ================= */}
      <Modal 
        visible={renameVisible} 
        transparent 
        animationType="fade"
        onRequestClose={() => setRenameVisible(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback>
                <View style={styles.modalContent}>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Rename Group</Text>
                    <TouchableOpacity 
                      onPress={() => {
                        setRenameVisible(false);
                        Keyboard.dismiss();
                      }}
                      style={styles.modalCloseButton}
                    >
                      <Ionicons name="close-circle" size={28} color={COLORS.textLight} />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.modalBody}>
                    <Text style={styles.inputLabel}>Group Name</Text>
                    <TextInput
                      placeholder="Enter new group name"
                      placeholderTextColor={COLORS.textLight}
                      value={newName}
                      onChangeText={setNewName}
                      style={styles.modalInput}
                      autoFocus
                      returnKeyType="done"
                      onSubmitEditing={renameGroup}
                    />

                    <View style={styles.modalActions}>
                      <TouchableOpacity 
                        onPress={() => {
                          setRenameVisible(false);
                          Keyboard.dismiss();
                        }}
                        style={styles.cancelButton}
                      >
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        onPress={renameGroup}
                        style={styles.confirmButton}
                      >
                        <Text style={styles.confirmButtonText}>Rename</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </Modal>

      {/* ================= ADD MEMBER MODAL (CENTERED & SCROLLABLE) ================= */}
      <Modal 
        visible={addVisible} 
        transparent 
        animationType="fade"
        onRequestClose={() => setAddVisible(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback>
                <View style={styles.addMemberModalContent}>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Add Members</Text>
                    <TouchableOpacity 
                      onPress={() => {
                        setAddVisible(false);
                        Keyboard.dismiss();
                      }}
                      style={styles.modalCloseButton}
                    >
                      <Ionicons name="close-circle" size={28} color={COLORS.textLight} />
                    </TouchableOpacity>
                  </View>

                  <ScrollView 
                    style={styles.scrollableModalBody}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                  >
                    <View style={styles.modalBody}>
                      {/* Registered User Section */}
                      <View style={styles.addMemberSection}>
                        <View style={styles.addMemberHeader}>
                          <Ionicons name="person-add" size={20} color={COLORS.primary} />
                          <Text style={styles.addMemberTitle}>Registered User</Text>
                        </View>
                        <Text style={styles.inputLabel}>Email Address</Text>
                        <TextInput
                          placeholder="user@example.com"
                          placeholderTextColor={COLORS.textLight}
                          value={email}
                          onChangeText={setEmail}
                          style={styles.modalInput}
                          keyboardType="email-address"
                          autoCapitalize="none"
                          returnKeyType="done"
                          onSubmitEditing={addRegisteredMember}
                        />
                        <TouchableOpacity 
                          onPress={addRegisteredMember} 
                          style={styles.addButton}
                        >
                          <Ionicons name="checkmark-circle" size={20} color="#fff" />
                          <Text style={styles.addButtonText}>Add Registered User</Text>
                        </TouchableOpacity>
                      </View>

                      <View style={styles.divider}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>OR</Text>
                        <View style={styles.dividerLine} />
                      </View>

                      {/* Guest Section */}
                      <View style={styles.addMemberSection}>
                        <View style={styles.addMemberHeader}>
                          <Ionicons name="person-outline" size={20} color={COLORS.primary} />
                          <Text style={styles.addMemberTitle}>Guest Member</Text>
                        </View>
                        <Text style={styles.inputLabel}>Guest Name</Text>
                        <TextInput
                          placeholder="Enter guest name"
                          placeholderTextColor={COLORS.textLight}
                          value={guestName}
                          onChangeText={setGuestName}
                          style={styles.modalInput}
                          returnKeyType="done"
                          onSubmitEditing={addGuestMember}
                        />
                        <TouchableOpacity 
                          onPress={addGuestMember} 
                          style={styles.addGuestButton}
                        >
                          <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.primary} />
                          <Text style={styles.addGuestButtonText}>Add Guest</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </ScrollView>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}