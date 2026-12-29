import { mount } from 'svelte'
import '../journey/app.css'
import Grid from './Grid.svelte'

export default mount(Grid, { target: document.getElementById('app')! })
