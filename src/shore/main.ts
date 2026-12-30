import { mount } from 'svelte'
import '../journey/app.css'
import Trial from './Trial.svelte'

export default mount(Trial, { target: document.getElementById('app')! })
