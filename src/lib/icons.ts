// Lucide React Icons - Centralized exports
// Use this to import icons consistently across the app

export * from 'lucide-react'

// Common icon groups for easy importing
export const navigationIcons = {
  Menu: 'Menu',
  X: 'X',
  ChevronLeft: 'ChevronLeft',
  ChevronRight: 'ChevronRight',
  ChevronUp: 'ChevronUp',
  ChevronDown: 'ChevronDown',
  ArrowRight: 'ArrowRight',
  ArrowLeft: 'ArrowLeft',
  ArrowUp: 'ArrowUp',
  ArrowDown: 'ArrowDown',
}

export const actionIcons = {
  Plus: 'Plus',
  Minus: 'Minus',
  Check: 'Check',
  CheckCircle: 'CheckCircle',
  CheckCircle2: 'CheckCircle2',
  Trash: 'Trash',
  Trash2: 'Trash2',
  Edit: 'Edit',
  Edit2: 'Edit2',
  Edit3: 'Edit3',
  Save: 'Save',
  Copy: 'Copy',
  Download: 'Download',
  Upload: 'Upload',
  RefreshCw: 'RefreshCw',
  RotateCcw: 'RotateCcw',
}

export const uiIcons = {
  Search: 'Search',
  Filter: 'Filter',
  Settings: 'Settings',
  Menu: 'Menu',
  MoreHorizontal: 'MoreHorizontal',
  MoreVertical: 'MoreVertical',
  Grid: 'Grid',
  List: 'List',
  Home: 'Home',
  User: 'User',
  Users: 'Users',
  Bell: 'Bell',
  Mail: 'Mail',
  Phone: 'Phone',
  MapPin: 'MapPin',
  Map: 'Map',
  Navigation: 'Navigation',
  Calendar: 'Calendar',
  Clock: 'Clock',
  Time: 'Time',
  Timer: 'Timer',
  CalendarDays: 'CalendarDays',
  CalendarRange: 'CalendarRange',
}

export const commerceIcons = {
  ShoppingCart: 'ShoppingCart',
  ShoppingBag: 'ShoppingBag',
  CreditCard: 'CreditCard',
  DollarSign: 'DollarSign',
  Receipt: 'Receipt',
  Invoice: 'Invoice',
  Tag: 'Tag',
  Tags: 'Tags',
  PriceTag: 'PriceTag',
  Gift: 'Gift',
  Box: 'Box',
  Package: 'Package',
  Truck: 'Truck',
  Store: 'Store',
  Building: 'Building',
  Warehouse: 'Warehouse',
}

export const foodIcons = {
  Utensils: 'Utensils',
  UtensilsCrossed: 'UtensilsCrossed',
  ChefHat: 'ChefHat',
  Pizza: 'Pizza',
  Hamburger: 'Hamburger',
  Sandwich: 'Sandwich',
  Salad: 'Salad',
  Soup: 'Soup',
  BowlRice: 'BowlRice',
  Meat: 'Meat',
  Fish: 'Fish',
  Egg: 'Egg',
  Cookie: 'Cookie',
  IceCream: 'IceCream',
  Coffee: 'Coffee',
  Tea: 'Tea',
  Wine: 'Wine',
  Beer: 'Beer',
  Martini: 'Martini',
  GlassWater: 'GlassWater',
}

export const statusIcons = {
  CheckCircle: 'CheckCircle',
  AlertCircle: 'AlertCircle',
  AlertTriangle: 'AlertTriangle',
  Info: 'Info',
  XCircle: 'XCircle',
  HelpCircle: 'HelpCircle',
  Loader: 'Loader',
  Loader2: 'Loader2',
  Activity: 'Activity',
  Heart: 'Heart',
  Star: 'Star',
  Award: 'Award',
  Trophy: 'Trophy',
  Flag: 'Flag',
  Shield: 'Shield',
  Lock: 'Lock',
  Unlock: 'Unlock',
  Eye: 'Eye',
  EyeOff: 'EyeOff',
}

export const socialIcons = {
  MessageCircle: 'MessageCircle',
  MessageSquare: 'MessageSquare',
  Send: 'Send',
  Share: 'Share',
  Share2: 'Share2',
  Link: 'Link',
  Link2: 'Link2',
  ExternalLink: 'ExternalLink',
  Facebook: 'Facebook',
  Twitter: 'Twitter',
  Instagram: 'Instagram',
  Youtube: 'Youtube',
  Whatsapp: 'MessageCircle', // Use MessageCircle for WhatsApp
  Telegram: 'Send',
  Discord: 'MessageSquare',
}

// All icons as a single object for easy access
export const lucideIcons = {
  ...navigationIcons,
  ...actionIcons,
  ...uiIcons,
  ...commerceIcons,
  ...foodIcons,
  ...statusIcons,
  ...socialIcons,
}

// Helper to get icon component by name (for dynamic rendering)
export function getIconComponent(name: string) {
  // This would be used with dynamic imports if needed
  return name
}

// Re-export all icons from lucide-react
export { 
  Menu, X, ChevronLeft, ChevronRight, ChevronUp, ChevronDown,
  ArrowRight, ArrowLeft, ArrowUp, ArrowDown,
  Plus, Minus, Check, CheckCircle, CheckCircle2, Trash, Trash2,
  Edit, Edit2, Edit3, Save, Copy, Download, Upload,
  Search, Filter, Settings, MoreHorizontal, MoreVertical,
  Grid, List, Home, User, Users, Bell, Mail, Phone,
  MapPin, Map, Navigation, Calendar, Clock, Time, Timer,
  CalendarDays, CalendarRange,
  ShoppingCart, ShoppingBag, CreditCard, DollarSign, Receipt,
  Invoice, Tag, Tags, PriceTag, Gift, Box, Package, Truck,
  Store, Building, Warehouse,
  Utensils, UtensilsCrossed, ChefHat, Pizza, Hamburger,
  Sandwich, Salad, Soup, BowlRice, Meat, Fish, Egg,
  Cookie, IceCream, Coffee, Tea, Wine, Beer, Martini,
  GlassWater,
  AlertCircle, AlertTriangle, Info, XCircle, HelpCircle,
  Loader, Loader2, Activity, Heart, Star, Award, Trophy,
  Flag, Shield, Lock, Unlock, Eye, EyeOff,
  MessageCircle, MessageSquare, Send, Share, Share2,
  Link, Link2, ExternalLink, Facebook, Twitter,
  Instagram, Youtube, Telegram, Discord,
} from 'lucide-react'