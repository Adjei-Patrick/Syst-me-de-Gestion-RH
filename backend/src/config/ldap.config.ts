import { Strategy as LdapStrategy } from 'passport-ldapauth';

export const getLdapConfig = () => {
  if (process.env.LDAP_ENABLED !== 'true') {
    return null;
  }

  return {
    server: {
      url: process.env.LDAP_URL || '',
      bindDN: process.env.LDAP_BIND_DN || '',
      bindCredentials: process.env.LDAP_BIND_PASSWORD || '',
      searchBase: process.env.LDAP_SEARCH_BASE || '',
      searchFilter: process.env.LDAP_SEARCH_FILTER || '(sAMAccountName={{username}})',
      searchAttributes: [
        'sAMAccountName',
        'mail',
        'givenName',
        'sn',
        'displayName',
        'memberOf',
        'department',
        'title'
      ],
      tlsOptions: {
        rejectUnauthorized: false, // En production, mettre à true avec certificats valides
      },
    },
    usernameField: 'username',
    passwordField: 'password',
    passReqToCallback: false,
  };
};

// Fonction pour extraire les informations de l'utilisateur LDAP
export const extractLdapUserInfo = (ldapUser: any) => {
  return {
    username: ldapUser.sAMAccountName || ldapUser.uid,
    email: ldapUser.mail,
    firstName: ldapUser.givenName,
    lastName: ldapUser.sn,
    displayName: ldapUser.displayName,
    department: ldapUser.department,
    title: ldapUser.title,
    groups: ldapUser.memberOf || [],
  };
};



