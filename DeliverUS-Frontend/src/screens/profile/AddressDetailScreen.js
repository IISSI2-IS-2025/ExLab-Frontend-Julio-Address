import React, {useState} from 'react'
import { StyleSheet, View, ScrollView, KeyboardAvoidingView, Platform, Pressable, Switch  } from 'react-native' //NOTESE EL USO DE SWITCH
import * as yup from 'yup'
import InputItem from '../../components/InputItem'
import TextSemibold from '../../components/TextSemibold'
import TextRegular from '../../components/TextRegular'
import { addAddress } from '../../api/AddressEndpoints'
import { showMessage } from 'react-native-flash-message'
import { brandPrimary, brandPrimaryTap, brandSuccessDisabled } from '../../styles/GlobalStyles'
import * as GlobalStyles from '../../styles/GlobalStyles'
import { ErrorMessage, Formik } from 'formik'
import TextError from '../../components/TextError'

export default function AddressDetailScreen ({ navigation, route }) {
const [backendErrors, setBackendErrors] = useState()

const initialAddressValues = { alias: null, street: null, city: null, province: null, zipCode: null, isDefault: false}
const validationSchema = yup.object().shape({
    alias: yup
      .string()
      .required('El alias es obligatorio'),
    street: yup
      .string()
      .required('La calle es obligatoria'),
    city: yup
      .string()
      .required('La ciudad es obligatoria'),
    province: yup
      .string()
      .required('La provincia es obligatoria'),
    zipCode: yup
      .string()
      .matches(/^[0-9]{5}$/, 'Código postal debe tener 5 dígitos')
      .required('El código postal es obligatorio')
  })

  const createAddress = async (values) => {
    setBackendErrors([])
    try {
      const createdAddress = await addAddress(values)
      showMessage({
        message: `Address ${createdAddress.alias} succesfully created`,
        type: 'success',
        style: GlobalStyles.flashStyle,
        titleStyle: GlobalStyles.flashTextStyle
      })
      navigation.navigate('AddressScreen', { dirty: true })
    } catch (error) {
      console.log(error)
      setBackendErrors(error.errors)
    }
  }

  return (
    <Formik
      initialValues={initialAddressValues}
      validationSchema={validationSchema}
      onSubmit={createAddress}>
      {({ handleSubmit, isValid, values, setFieldValue }) => (
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardView}
          >
          <View style={styles.container}>
            <TextSemibold textStyle={styles.title}>Nueva direccion</TextSemibold>
                <InputItem
                  name='alias'
                  label='Alias'
                  placeholder='Casa, Trabajo...'
                />
                <InputItem
                  name='street'
                  label='Calle'
                  placeholder='Ej: Mejos 1'
                />
                <InputItem
                  name='city'
                  label='Ciudad'
                  placeholder='Ej: Dos Hermanas'
                />
                <InputItem
                  name='province'
                  label='Provincia'
                  placeholder='Ej: Sevilla'
                />
                <InputItem
                  name='zipCode'
                  label='Código postal'
                  placeholder='41700'
                  keyboardType="numeric"
                />
                <View style={styles.toggleContainer}>
                  <TextSemibold textStyle={styles.toggleLabel}>Dirección predeterminada</TextSemibold>
                  <Switch
                    trackColor={{ false: GlobalStyles.brandSuccess, true: GlobalStyles.brandSuccessTap}}
                    thumbColor={values.isDefault ? GlobalStyles.brandSuccess : '#f4f3f4'}
                    value={values.isDefault}
                    onValueChange={value =>
                      setFieldValue('isDefault', value)
                    }
                  />
                </View>
                  <ErrorMessage name={'isDefault'} render={msg => <TextError>{msg}</TextError> }/>

                  {backendErrors &&
                    backendErrors.map((error, index) => <TextError key={index}>{error.param}-{error.msg}</TextError>)
                  }

                  <Pressable
                    onPress={ handleSubmit }
                    disabled={!isValid}
                    style={({ pressed }) => [
                      {
                        backgroundColor: pressed
                          ? GlobalStyles.brandSuccessTap
                          : GlobalStyles.brandSuccess
                      },
                      styles.button,
                      !isValid && { backgroundColor: brandSuccessDisabled }
                    ]}>
                      <TextSemibold textStyle={styles.buttonText}>
                        Guardar dirección
                      </TextSemibold>
                  </Pressable>
                
              </View>
          </KeyboardAvoidingView>
        </ScrollView>
      )}
    </Formik>
  )
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1
  },
  keyboardView: {
    flex: 1
  },
  container: {
    flex: 1,
    padding: 20
  },
  title: {
    fontSize: 20,
    marginBottom: 15
  },
  button: {
    borderRadius: 8,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20
  },
  buttonText: {
    fontSize: 16,
    color: 'white'
  },
  toggleContainer: {
   flexDirection: 'row',
   alignItems: 'center',
   justifyContent: 'space-between',
   marginTop: 20
 },
 toggleLabel: {
   fontSize: 16
 },
})
