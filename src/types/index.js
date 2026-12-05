/**
 * Shared JSDoc type definitions for Haverity HVHY.
 * The project uses plain JavaScript; these typedefs provide editor hints and
 * document the contract that a future backend API should honour.
 */

/**
 * @typedef {"individual" | "corporate"} AccountType
 * @typedef {"user" | "corporate" | "admin"} UserRole
 * @typedef {"active" | "suspended"} UserStatus
 */

/**
 * @typedef {Object} NotificationPreferences
 * @property {boolean} email
 * @property {boolean} sms
 * @property {boolean} inApp
 * @property {boolean} whatsapp
 * @property {number[]} intervals
 */

/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} fullName
 * @property {string} email
 * @property {string} phone
 * @property {string} [password]
 * @property {AccountType} accountType
 * @property {UserRole} role
 * @property {UserStatus} status
 * @property {string} createdAt
 * @property {string} [companyName]
 * @property {string} [companyRegNumber]
 * @property {string} [businessEmail]
 * @property {string} [businessPhone]
 * @property {string} [subscriptionId]
 * @property {NotificationPreferences} notificationPrefs
 * @property {boolean} onboardingComplete
 */

/**
 * @typedef {"Private" | "Commercial"} VehicleType
 * @typedef {Object} Vehicle
 * @property {string} id
 * @property {string} ownerId
 * @property {string} registrationNumber
 * @property {VehicleType} type
 * @property {string} category
 * @property {string} make
 * @property {string} model
 * @property {number} year
 * @property {string} colour
 * @property {string} vin
 * @property {string} ownershipType
 * @property {string} createdAt
 */

/**
 * @typedef {Object} DocumentVersion
 * @property {string} id
 * @property {string} issueDate
 * @property {string} expirationDate
 * @property {string} fileName
 * @property {string} uploadedAt
 * @property {string} [note]
 */

/**
 * @typedef {"verified" | "pending" | "rejected" | "correction-requested"} VerificationStatus
 * @typedef {Object} VehicleDocument
 * @property {string} id
 * @property {string} vehicleId
 * @property {string} ownerId
 * @property {string} name
 * @property {string} number
 * @property {string} category
 * @property {string} issueDate
 * @property {string} expirationDate
 * @property {VerificationStatus} verificationStatus
 * @property {string} fileName
 * @property {string} fileType
 * @property {number} fileSize
 * @property {string} uploadedAt
 * @property {DocumentVersion[]} versions
 */

/**
 * @typedef {"expiry" | "subscription" | "vehicle" | "verification"} NotificationCategory
 * @typedef {Object} Notification
 * @property {string} id
 * @property {string} userId
 * @property {string} title
 * @property {string} message
 * @property {NotificationCategory} category
 * @property {string} [vehicleId]
 * @property {string} [documentId]
 * @property {string} createdAt
 * @property {boolean} read
 * @property {string} [actionUrl]
 */

/**
 * @typedef {"individual" | "corporate"} PlanAudience
 * @typedef {Object} SubscriptionPlan
 * @property {string} id
 * @property {string} name
 * @property {PlanAudience} audience
 * @property {number} monthlyPrice
 * @property {number} annualPrice
 * @property {number} vehicleLimit
 * @property {number} documentLimit
 * @property {number} userLimit
 * @property {string[]} features
 */

/**
 * @typedef {"active" | "expired" | "cancelled" | "trialing"} SubscriptionStatus
 * @typedef {Object} Subscription
 * @property {string} id
 * @property {string} userId
 * @property {string} planId
 * @property {"monthly" | "annual"} billing
 * @property {SubscriptionStatus} status
 * @property {string} startedAt
 * @property {string} renewsAt
 * @property {number} amount
 */

/**
 * @typedef {"successful" | "pending" | "failed"} PaymentStatus
 * @typedef {Object} Payment
 * @property {string} id
 * @property {string} userId
 * @property {string} reference
 * @property {string} planId
 * @property {number} amount
 * @property {"monthly" | "annual"} billing
 * @property {PaymentStatus} status
 * @property {string} paidAt
 * @property {string} channel
 */

/**
 * @typedef {"upcoming" | "due" | "overdue" | "completed"} MaintenanceStatus
 * @typedef {Object} MaintenanceRecord
 * @property {string} id
 * @property {string} vehicleId
 * @property {string} ownerId
 * @property {string} type
 * @property {string} title
 * @property {string} dueDate
 * @property {string} [completedDate]
 * @property {MaintenanceStatus} status
 * @property {string} [notes]
 * @property {number} [mileage]
 */

/**
 * @typedef {"Admin" | "Fleet Manager" | "Viewer"} EmployeeRole
 * @typedef {"active" | "invited" | "suspended"} EmployeeStatus
 * @typedef {Object} Employee
 * @property {string} id
 * @property {string} companyOwnerId
 * @property {string} name
 * @property {string} email
 * @property {EmployeeRole} role
 * @property {EmployeeStatus} status
 * @property {string} addedAt
 */

/**
 * @typedef {Object} ActivityItem
 * @property {string} id
 * @property {string} userId
 * @property {string} description
 * @property {string} type
 * @property {string} createdAt
 */

export {};
