import List "mo:core/List";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Blob "mo:core/Blob";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Char "mo:core/Char";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile System
  public type UserProfile = {
    username : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let usernameToUser = Map.empty<Text, Principal>();

  // Get caller's own profile
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  // Get another user's profile (own profile or admin)
  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  // Save caller's profile (username registration)
  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };

    // Validate username
    validateUsername(profile.username);

    // Check if username is already taken by another user
    switch (usernameToUser.get(profile.username)) {
      case (?existingUser) {
        if (existingUser != caller) {
          Runtime.trap("Username already taken");
        };
        // Same user updating their profile with same username is OK
      };
      case null {
        // Username is available
      };
    };

    // Remove old username mapping if user is updating
    switch (userProfiles.get(caller)) {
      case (?oldProfile) {
        usernameToUser.remove(oldProfile.username);
      };
      case null {};
    };

    // Save new profile and username mapping
    userProfiles.add(caller, profile);
    usernameToUser.add(profile.username, caller);
  };

  // Lookup user by username
  public query ({ caller }) func getUserByUsername(username : Text) : async ?Principal {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can lookup other users");
    };
    usernameToUser.get(username);
  };

  // Message types
  type Message = {
    sender : Principal;
    timestamp : Int;
    content : MessageContent;
  };

  type MessageContent = {
    #text : Text;
    #photo : Blob;
    #voice : Blob;
  };

  module Message {
    public func compareByTimestamp(a : Message, b : Message) : Order.Order {
      Int.compare(a.timestamp, b.timestamp);
    };
  };

  type Conversation = {
    participants : [Principal];
    messages : List.List<Message>;
  };

  let conversations = Map.empty<Text, Conversation>();

  // Send a message to another user
  public shared ({ caller }) func sendMessage(to : Principal, content : MessageContent) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };

    // Verify sender has a profile (username)
    switch (userProfiles.get(caller)) {
      case null {
        Runtime.trap("You must create a profile before sending messages");
      };
      case (?_) {};
    };

    // Verify recipient exists
    switch (userProfiles.get(to)) {
      case null {
        Runtime.trap("Recipient user does not exist");
      };
      case (?_) {};
    };

    let message = {
      sender = caller;
      timestamp = Time.now();
      content;
    };

    let conversationKey = getConversationKey(caller, to);

    switch (conversations.get(conversationKey)) {
      case null {
        let newMessages = List.empty<Message>();
        newMessages.add(message);
        let newConversation = {
          participants = [caller, to];
          messages = newMessages;
        };
        conversations.add(conversationKey, newConversation);
      };
      case (?conversation) {
        let newMessages = conversation.messages.clone();
        newMessages.add(message);
        let updatedConversation = {
          participants = conversation.participants;
          messages = newMessages;
        };
        conversations.add(conversationKey, updatedConversation);
      };
    };
  };

  // Get conversation with another user
  public query ({ caller }) func getConversation(withUser : Principal) : async [Message] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view conversations");
    };

    let conversationKey = getConversationKey(caller, withUser);

    switch (conversations.get(conversationKey)) {
      case null { [] }; // Return empty array if no conversation exists yet
      case (?conversation) {
        // Verify caller is a participant
        let isParticipant = conversation.participants.find(
          func(participant) { participant == caller }
        );

        switch (isParticipant) {
          case null {
            Runtime.trap("Unauthorized: You are not a participant in this conversation");
          };
          case (?_) {
            conversation.messages.toArray().sort(Message.compareByTimestamp);
          };
        };
      };
    };
  };

  // Helper function to create consistent conversation keys
  func getConversationKey(participant1 : Principal, participant2 : Principal) : Text {
    let id1 = participant1.toText();
    let id2 = participant2.toText();
    if (Text.compare(id1, id2) == #less) {
      id1.concat(id2);
    } else {
      id2.concat(id1);
    };
  };

  // Helper function to validate username format
  func validateUsername(username : Text) {
    if (username.size() < 3 or username.size() > 20) {
      Runtime.trap("Invalid username: Must be between 3 and 20 characters");
    };

    let chars = username.chars();
    for (char in chars) {
      if (not isValidUsernameChar(char)) {
        Runtime.trap("Invalid username: Must contain only letters, numbers, underscores, or spaces");
      };
    };
  };

  func isValidUsernameChar(char : Char) : Bool {
    char.isDigit() or char.isUpper() or char.isLower() or char == '_' or char == ' ';
  };
};
