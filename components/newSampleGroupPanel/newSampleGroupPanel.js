$(document).ready(function(){
    $('.showAllSampleGroupOnCancel').on('click', function(){
        $('.editGroupInput').attr('disabled', 'disabled');
        $('#allSampleGroupPanel').show();
        $('.recordEditBtn').show();
        $('#editSampleGroupPanel').hide();
        $('#editSampleGroupSaveBtn').hide();
        $('#newSampleGroupPanel').hide();
    });
    $('#newSampleGroupSaveBtn').on('click', function(){
        JSUTIL.startSpinner();
        JSUTIL.callAJAXFormPost('newSampleGroupCreateForm', callbackAfterSampleGroupCreateAndUpdate);
    });
    $('#newShortCodeInput').on('change', function () {
        console.log($(this).val());
        $('#newShortCodeInputHelp').hide();
        var postUrl = JSUTIL.getUrl('/lb/sampletypes/is_shortcode_unique?shortcode=' + $(this).val());
        JSUTIL.callAJAXGet(postUrl, checkShortCodeCallback);
    });
    $('#newShortCodeInput').on('keyup', function () {
        $(this).val($(this).val().toUpperCase());
    });
}); 
function callbackAfterSampleGroupCreateAndUpdate(response){
    console.log(response);
    location.reload();
}
function checkShortCodeCallback(data) {
    if(!data) {
        $('#newShortCodeInputHelp').show();
        $('#newShortCodeInput').val('');
    }
}