const { AndroidConfig, withAndroidStyles } = require('expo/config-plugins');

/** Remplace le vert par défaut d'Android (calendrier, interrupteurs, boutons des messages) par la couleur donnée. */
module.exports = (config, color) =>
  withAndroidStyles(config, (c) => {
    c.modResults = AndroidConfig.Styles.assignStylesValue(c.modResults, {
      add: true,
      parent: AndroidConfig.Styles.getAppThemeGroup(),
      name: 'colorAccent',
      value: color,
    });
    return c;
  });
